"""Runs one formula through the visible Trexsim UI and returns displayed results."""
from browser_adapter import SimulationFailure, TrexsimBrowser


async def simulate(config, code: str, mode: str = "fast", *, approval=None) -> dict:
    if mode == "slow":
        from submission_manager import is_approved_submission
        if not is_approved_submission(approval) or approval.row.get("code") != code:
            raise PermissionError("Slow Trexsim runs require an approval-manager decision")
        if config.slow_submit_behavior not in {"auto", "button"}:
            raise RuntimeError("Set TREXSIM_SLOW_SUBMIT_BEHAVIOR after verifying the authenticated page")
        if not config.submitted_selector:
            raise RuntimeError("Configure TREXSIM_SUBMITTED_SELECTOR to confirm submission success")
        if config.slow_submit_behavior == "button" and not config.submit_button_selector:
            raise RuntimeError("Button submission requires TREXSIM_SUBMIT_BUTTON_SELECTOR")
    headless = mode == "fast" and getattr(config, "headless_fast", True)
    async with TrexsimBrowser(config.browser_profile, config.trexsim_url, config, headless=headless) as browser:
        await browser.open()
        result = await browser.simulate(code, mode, approval=approval)
        if mode == "slow":
            try:
                if config.slow_submit_behavior == "button":
                    confirmation = await browser.submit(approval)
                else:
                    confirmation = await browser.wait_for_submission(approval)
            except Exception as exc:
                raise SimulationFailure("Simulation completed, but submission success was not confirmed: " + str(exc), result) from exc
            result["submission_status"] = "confirmed"
            result["submission_confirmation"] = confirmation
        else:
            result["submission_status"] = "not_submitted"
        return result

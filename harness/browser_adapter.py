"""Visible Playwright adapter using a persistent local profile across runs."""
from __future__ import annotations

import asyncio
import json
import os
import re
from pathlib import Path
from urllib.parse import urlparse


def login_page(url: str, body: str, password_visible: bool) -> bool:
    return (password_visible or bool(re.search(r"/(?:login|signin|sign-in|auth)(?:/|$)", url, re.I))
            or bool(re.search(r"\b(?:sign in|log in|login)\b", body, re.I)))


# Configuration/login problems that must not be stored as formula rejection feedback.
INFRA_MARKERS = ("Set TREXSIM_", "Configure TREXSIM_", "Login is still required",
                 "stdin is not interactive", "Mode selector must match",
                 "Mode selector did not confirm", "editor does not contain", "not eligible to simulate",
                 "ERR_NETWORK_ACCESS_DENIED", "did not show a fresh completed result or error")


def is_infra_error(message: str) -> bool:
    return any(marker in message for marker in INFRA_MARKERS)


def same_code(a: str, b: str) -> bool:
    """Compare code ignoring blank lines and trailing spaces: CodeMirror's innerText doubles blank lines."""
    lines = lambda s: [line.rstrip() for line in (s or "").replace("\r\n", "\n").splitlines() if line.strip()]
    return lines(a) == lines(b)


def completion_state(before: dict, current: dict) -> str | None:
    status = str(current.get("status") or "").lower()
    changed = current.get("signature") != before.get("signature")
    if changed and status in {"success", "complete", "completed", "done"} and current.get("has_result"):
        return "complete"
    is_error = bool(current.get("error")) or status in {"error", "failed", "failure", "invalid", "exception", "cancelled", "aborted"}
    if is_error:
        if (current.get("error") != before.get("error")
                or status != str(before.get("status") or "").lower()
                or current.get("signature") != before.get("signature")):
            return "error"
        return None
    if status in {"created", "queued", "running", "pending", "processing", "submitted"}:
        return None
    if changed and status in {"success", "complete", "completed", "done"}:
        return "incomplete"
    if changed and not status and current.get("has_result") and not current.get("busy"):
        return "complete"
    return None


class SimulationFailure(RuntimeError):
    def __init__(self, message: str, result: dict | None = None, simulation_status: str = "failed"):
        super().__init__(message)
        self.result = result
        self.simulation_status = simulation_status


class TrexsimBrowser:
    REQUIRED_SELECTORS = ("editor_selector", "mode_control_selector", "simulate_button_selector")

    def __init__(self, profile, url, config, headless: bool = False):
        self.profile, self.url, self.config, self.headless = profile, url, config, headless

    def _selector(self, name: str) -> str:
        value = getattr(self.config, name, "")
        if not value:
            key = name.removesuffix("_selector").upper()
            raise RuntimeError(f"Set TREXSIM_{key}_SELECTOR after inspecting the authenticated page")
        return value

    async def __aenter__(self):
        from playwright.async_api import async_playwright
        self.pw = await async_playwright().start()
        self.context = await self.pw.chromium.launch_persistent_context(str(self.profile), headless=self.headless)
        self.page = self.context.pages[0] if self.context.pages else await self.context.new_page()
        return self

    async def __aexit__(self, *_):
        await self.context.close()
        await self.pw.stop()

    async def open(self):
        # Fail closed on missing configuration before launching anything or prompting a human.
        for name in self.REQUIRED_SELECTORS:
            self._selector(name)
        await self.page.goto(self.url, wait_until="domcontentloaded")
        await self.page.bring_to_front()
        if await self._login_required():
            if await self._auto_login():
                try:
                    await self.page.wait_for_load_state("domcontentloaded", timeout=15000)
                except Exception:
                    pass
                await self.page.wait_for_timeout(1000)
            if await self._login_required() and self.headless:
                raise RuntimeError("Login is still required and the browser is headless; set TREXSIM_USERNAME/"
                                   "TREXSIM_PASSWORD, or run once with TREXSIM_HEADLESS_FAST=0 and sign in")
            if await self._login_required():
                print("Sign in in the visible browser, then press Enter here to continue.")
                try:
                    await asyncio.to_thread(input)
                except EOFError:
                    raise RuntimeError("stdin is not interactive; cannot wait for manual login confirmation. "
                                       "Run in a real terminal, or complete the login first.") from None
                if await self._login_required():
                    raise RuntimeError("Login is still required; finish signing in and retry")

    async def _auto_login(self) -> bool:
        username, password = os.getenv("TREXSIM_USERNAME", ""), os.getenv("TREXSIM_PASSWORD", "")
        host = (urlparse(self.page.url).hostname or "").lower()
        if not username or not password or not (host == "trexsim.com" or host.endswith(".trexsim.com")):
            return False
        user_fields = self.page.locator('input[type="email"], input[autocomplete="username"], input[name*="user" i], input[name*="email" i]')
        pass_fields = self.page.locator('input[type="password"]')
        users = [user_fields.nth(i) for i in range(await user_fields.count())]
        users = [field for field in users if await field.is_visible()]
        passwords = [pass_fields.nth(i) for i in range(await pass_fields.count())]
        passwords = [field for field in passwords if await field.is_visible()]
        if len(users) != 1 or len(passwords) != 1:
            return False
        form = passwords[0].locator("xpath=ancestor::form")
        submits = form.locator('button:not([type]), button[type="submit"], input[type="submit"]')
        buttons = [submits.nth(i) for i in range(await submits.count())]
        buttons = [button for button in buttons if await button.is_visible()]
        if len(buttons) != 1:
            return False
        await users[0].fill(username)
        await passwords[0].fill(password)
        await buttons[0].click()
        return True

    async def _ensure_extension_parser(self):
        """Install the extension's extraction logic when the unpacked extension is absent."""
        ready = await self.page.evaluate("() => typeof globalThis.TrexsimParser !== 'undefined'")
        if ready:
            return
        parser_path = Path(__file__).resolve().parents[1] / "extension" / "extraction" / "trexsim-parser.js"
        try:
            source = parser_path.read_text(encoding="utf-8")
        except OSError as exc:
            raise RuntimeError(f"Trexsim extraction parser is unavailable: {parser_path}") from exc
        await self.page.evaluate(source)
        if not await self.page.evaluate("() => typeof globalThis.TrexsimParser !== 'undefined'"):
            raise RuntimeError("Trexsim extraction parser did not initialize")

    async def _login_required(self) -> bool:
        password = self.page.locator('input[type="password"]')
        visible = await password.count() > 0 and await password.first.is_visible()
        return login_page(self.page.url, await self.page.locator("body").inner_text(), visible)

    async def insert_code(self, code: str):
        if not code.strip():
            raise ValueError("alpha code is empty")
        editor = self.page.locator(self._selector("editor_selector")).first
        await editor.wait_for(state="visible")
        actual = await editor.evaluate("""(root, code) => {
          const same = e => e === root || root.contains?.(e);
          const monaco = globalThis.monaco?.editor?.getEditors?.().filter(e => same(e.getDomNode()));
          if (monaco?.length === 1) { monaco[0].setValue(code); return monaco[0].getValue(); }
          const nodes = [root, ...root.querySelectorAll?.('*') || []];
          const cm = nodes.map(e => e.CodeMirror).filter(Boolean);
          if (cm.length === 1) { cm[0].setValue(code); return cm[0].getValue(); }
          if (cm.length > 1 || monaco?.length > 1) throw new Error('Editor selector matches multiple editor instances');
          return null;
        }""", code)
        if actual is None:
            tag = await editor.evaluate("e => e.tagName.toLowerCase()")
            editable = editor if tag in {"textarea", "input"} or await editor.get_attribute("contenteditable") == "true" else editor.locator('textarea, input, [contenteditable="true"]').first
            await editable.fill(code)
            tag = await editable.evaluate("e => e.tagName.toLowerCase()")
            actual = await editable.input_value() if tag in {"input", "textarea"} else await editable.inner_text()
        if not same_code(actual, code):
            raise RuntimeError("Trexsim editor does not contain the generated code")

    async def simulate(self, code: str, mode: str = "fast", timeout_ms: int = 600000, *, approval=None) -> dict:
        if mode not in {"fast", "slow"}:
            raise ValueError("mode must be fast or slow")
        if mode == "slow":
            from submission_manager import is_approved_submission
            if not is_approved_submission(approval):
                raise PermissionError("Slow Trexsim runs require an approval-manager decision")
            if self.config.slow_submit_behavior not in {"auto", "button"}:
                raise RuntimeError("Configure TREXSIM_SLOW_SUBMIT_BEHAVIOR after verifying the authenticated page")
            self._submission_confirmation_before = await self._submission_confirmation_text()
        await self._ensure_extension_parser()
        await self.insert_code(code)
        await self.select_mode(mode)
        before = await self._snapshot()
        if before.get("settings", {}).get("mode") != mode:
            raise RuntimeError(f"Mode selector did not confirm {mode} mode; simulation was not started")
        try:
            await self.trigger_simulation()
        except RuntimeError as exc:
            raise SimulationFailure(str(exc), before) from exc
        try:
            await self.page.wait_for_function("""before => {
              const parsed = globalThis.TrexsimParser.extractTrexsimAlpha();
              const signature = JSON.stringify([parsed.uuid, parsed.id, parsed.simulatedOn,
                parsed.settings?.mode, parsed.metrics, parsed.code]);
              const changed = signature !== before.result_signature;
              const status = String(parsed.status || '').toLowerCase();
              const succeeded = changed && ['success','complete','completed','done'].includes(status)
                && parsed.metrics?.ir != null;
              if (succeeded) return true;
              const failed = parsed.error || ['error','failed','failure','invalid','exception','cancelled','aborted'].includes(status);
              return failed && (parsed.error !== before.error || status !== before.status || changed);
            }""", arg=before,
                timeout=timeout_ms, polling="raf")
        except Exception as exc:
            result = await self._snapshot()
            raise SimulationFailure("Trexsim did not show a fresh completed result or error before timeout", result,
                                    "incomplete") from exc
        await self.page.wait_for_timeout(2000)
        result = await self._snapshot()
        state = completion_state(before, result)
        if state == "error":
            raise SimulationFailure("Trexsim simulation failed: " + (result.get("error") or result.get("status", "unknown error")), result)
        if state == "incomplete":
            raise SimulationFailure("Trexsim reported completion without a usable IR result", result, "incomplete")
        if state != "complete":
            raise SimulationFailure("Trexsim showed a terminal state without a fresh, usable result", result, "incomplete")
        result["status"] = "success"
        result["error"] = ""
        result["simulation_status"] = "completed"
        result["mode"] = result.get("settings", {}).get("mode")
        if result["mode"] != mode:
            raise SimulationFailure(f"Requested {mode} simulation but visible result does not confirm it", result, "incomplete")
        if not same_code(result.get("code"), code):
            raise SimulationFailure("Trexsim editor content changed during simulation", result, "incomplete")
        if result == before:
            raise SimulationFailure("No new simulation result detected", result, "incomplete")
        return result

    async def select_mode(self, mode: str):
        value = getattr(self.config, f"{mode}_mode_value")
        selector = self._selector("mode_control_selector").replace("{mode}", mode).replace("{value}", value)
        root = self.page.locator(selector)
        if await root.count() != 1:
            raise RuntimeError(f"Mode selector must match exactly one element: {selector}")
        root = root.first
        await root.wait_for(state="visible")
        tag = await root.evaluate("e => e.tagName.toLowerCase()")
        input_type = (await root.get_attribute("type") or "").lower()
        if tag == "select":
            await root.select_option(value=value)
            return
        if input_type in {"radio", "checkbox"}:
            await root.check()
            return

        # A wrapper selector can contain both Fast OS and Slow OS labels.
        desired = f"{mode} os"
        if " ".join((await root.inner_text()).lower().split()) == desired:
            await root.click()
            return
        labels = root.locator("label")
        for label in await labels.all():
            if " ".join((await label.inner_text()).lower().split()) == desired:
                radio = label.locator('input[type="radio"], input[type="checkbox"]')
                if await radio.count():
                    await radio.first.check()
                else:
                    await label.click()
                return
        text = root.get_by_text(f"{mode.title()} OS", exact=True)
        if await text.count() == 1:
            await text.click()
            return
        raise RuntimeError(f"Could not select {mode} mode using selector: {selector}")

    async def trigger_simulation(self):
        button = self.page.locator(self._selector("simulate_button_selector"))
        if await button.count() != 1:
            raise RuntimeError("Simulation button selector must match exactly one element")
        await button.first.click()

    async def submit(self, approval):
        from submission_manager import is_approved_submission
        if not is_approved_submission(approval):
            raise PermissionError("Final submission must be approved by the submission manager")
        button = self.page.locator(self._selector("submit_button_selector"))
        if await button.count() != 1:
            raise RuntimeError("Submission button selector must match exactly one element")
        previous = self._submission_confirmation_before
        await button.first.click()
        return await self._wait_for_submission_confirmation(previous)

    async def wait_for_submission(self, approval):
        from submission_manager import is_approved_submission
        if not is_approved_submission(approval):
            raise PermissionError("Submission confirmation requires an approval-manager decision")
        return await self._wait_for_submission_confirmation(self._submission_confirmation_before)

    async def _submission_confirmation_text(self):
        confirmation = self.page.locator(self._selector("submitted_selector"))
        if await confirmation.count() != 1:
            raise RuntimeError("Submission confirmation selector must match exactly one element")
        return await confirmation.first.inner_text() if await confirmation.first.is_visible() else None

    async def _wait_for_submission_confirmation(self, previous):
        confirmation = self.page.locator(self._selector("submitted_selector"))
        if await confirmation.count() != 1:
            raise RuntimeError("Submission confirmation selector must match exactly one element")
        await confirmation.first.wait_for(state="visible", timeout=30000)
        text = await confirmation.first.inner_text()
        if not text.strip() or (previous is not None and text == previous):
            raise RuntimeError("No fresh, non-empty submission confirmation appeared")
        return text

    async def _snapshot(self) -> dict:
        return await self.page.evaluate("""() => {
          const parsed = globalThis.TrexsimParser.extractTrexsimAlpha();
          const result_signature = JSON.stringify([parsed.uuid, parsed.id, parsed.simulatedOn,
            parsed.settings?.mode, parsed.metrics, parsed.code]);
          const signature = JSON.stringify([result_signature, parsed.status, parsed.error]);
          return {
            ...parsed,
            status: String(parsed.status || '').toLowerCase(),
            error: parsed.error || '',
            busy: ['created','queued','running','pending','processing','submitted'].includes(String(parsed.status || '').toLowerCase()),
            has_result: parsed.metrics?.ir != null,
            result_signature,
            signature,
            completion_signature: signature,
            text: '',
            raw_context: null,
            raw_context_text: '',
            raw_result_text: '',
          };
        }""")

import asyncio
import io
import json
import unittest
import os
import tempfile
from contextlib import redirect_stderr, redirect_stdout
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import AsyncMock, Mock, patch

from config import Config
from correlation import pearson
from evaluator import compare_with_history, evaluate, normalize_result
from exporter import export_candidates, export_csv, export_markdown
from browser_adapter import SimulationFailure, TrexsimBrowser, completion_state, login_page
from llm_client import Candidate
from optimizer import latest_rejection_parent, optimize
from researcher import research
from submission_manager import ApprovedSubmission, approve, queue
from store import Store
from simulator import simulate
from validator import duplicate_match, lookback, parameter_family_fingerprint, timing_warnings, validate


class HarnessChecks(unittest.TestCase):
    def test_optimization_uses_latest_rejection_not_latest_row(self):
        rows = [{"id": 1, "status": "rejected", "rejection": "low IR", "code": "alpha = ret1"},
                {"id": 2, "status": "generated", "rejection": "", "code": "alpha = ret2"}]
        self.assertEqual(latest_rejection_parent(rows)["id"], 1)
        candidate = Candidate(name="variation", family="momentum", thesis="test", lookback=1,
                              fields=["ret1"], code="alpha = cs_rank(ret1)", failure_mode="test")
        with patch("optimizer.research", return_value=candidate) as mocked:
            variation = optimize(Config(), [{"id": 1, "code": "alpha = ret1"}], "low IR", parent_id=1)
        feedback = mocked.call_args.args[1][-1]
        self.assertEqual(feedback["parent_code"], "alpha = ret1")
        self.assertEqual(feedback["rejection_reason"], "low IR")
        self.assertIn("targeted", feedback["mutation_instruction"])
        self.assertIn("one major design choice", feedback["mutation_instruction"])
        self.assertIn("rejection: low IR", variation.mutation_history)

    def test_stored_experiments_are_included_in_generation_prompt(self):
        candidate = Candidate(name="new", family="momentum", thesis="test", lookback=1,
                              fields=["ret1"], code="alpha = cs_rank(ret1)", failure_mode="test")
        history = [{"id": 5, "code": "alpha = ret1", "result": '{"metrics":{"ir":0.02}}',
                    "rejection": "IR below threshold"}]
        with patch("researcher.generate", return_value=candidate) as mocked:
            research(Config(), history)
        prompt = mocked.call_args.args[1]
        self.assertIn("alpha = ret1", prompt)
        self.assertIn("IR below threshold", prompt)
        self.assertIn("0.02", prompt)

    def test_profile_path_is_stable(self):
        with patch.dict(os.environ, {"TREXSIM_BROWSER_PROFILE": ".profile-test"}):
            self.assertEqual(Config.load().browser_profile, Path(__file__).resolve().parents[1] / ".profile-test")
        with patch.dict(os.environ, {}, clear=True):
            self.assertEqual(Config.load().database, Path(__file__).resolve().parents[1] / "data" / "experiments.db")
        with patch.dict(os.environ, {"RESEARCH_DB": "C:/temp/other.db"}):
            self.assertEqual(Config.load().database, Path("C:/temp/other.db"))

    def test_batch_and_revision_settings_load_from_env(self):
        with patch.dict(os.environ, {"INITIAL_ALPHA_COUNT": "5", "MAX_REVISIONS": "12"}):
            config = Config.load()
        self.assertEqual(config.initial_alpha_count, 5)
        self.assertEqual(config.max_revisions, 12)

    def test_csv_export_creates_parent_directory(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "data" / "experiments.csv"
            export_csv([], path)
            self.assertTrue(path.is_file())
            markdown_path = Path(directory) / "reports" / "experiments.md"
            export_markdown([], markdown_path)
            self.assertTrue(markdown_path.is_file())
            candidates_path = Path(directory) / "candidates"
            export_candidates([{"id": 42, "alpha_id": "stable-alpha-id", "code": "alpha = cs_rank(ret1)"}], candidates_path)
            self.assertEqual((candidates_path / "stable-alpha-id.py").read_text(encoding="utf-8"), "alpha = cs_rank(ret1)")

    def test_manual_login_detection(self):
        self.assertTrue(login_page("https://id.example/login", "", False))
        self.assertTrue(login_page("https://www.trexsim.com/alpha", "", True))
        self.assertFalse(login_page("https://www.trexsim.com/alpha", "Simulation Results", False))

    def test_editor_insertion_is_verified(self):
        code = "alpha = cs_rank(ret1)"
        editor = SimpleNamespace(wait_for=AsyncMock(), evaluate=AsyncMock(return_value=code))
        browser = TrexsimBrowser(Path("."), "", SimpleNamespace(editor_selector=".editor"))
        browser.page = SimpleNamespace(locator=Mock(return_value=SimpleNamespace(first=editor)))
        asyncio.run(browser.insert_code(code))
        editor.evaluate.assert_awaited_once()

    def test_simulation_uses_visible_button(self):
        button = SimpleNamespace(count=AsyncMock(return_value=1), click=AsyncMock())
        browser = TrexsimBrowser(Path("."), "", SimpleNamespace(simulate_button_selector=".simulate"))
        browser.page = SimpleNamespace(locator=Mock(return_value=SimpleNamespace(first=button, count=button.count)))
        asyncio.run(browser.trigger_simulation())
        browser.page.locator.assert_called_once_with(".simulate")
        button.click.assert_awaited_once()

    def test_mode_wrapper_selects_fast_label(self):
        radio = SimpleNamespace(check=AsyncMock())
        fast_label = SimpleNamespace(inner_text=AsyncMock(return_value="Fast OS"),
                                     locator=Mock(return_value=SimpleNamespace(count=AsyncMock(return_value=1), first=radio)))
        slow_label = SimpleNamespace(inner_text=AsyncMock(return_value="Slow OS"))
        root = SimpleNamespace(wait_for=AsyncMock(), evaluate=AsyncMock(return_value="label"),
                               get_attribute=AsyncMock(return_value=None), inner_text=AsyncMock(return_value="Fast OS Slow OS"),
                               locator=Mock(return_value=SimpleNamespace(all=AsyncMock(return_value=[slow_label, fast_label]))))
        browser = TrexsimBrowser(Path("."), "", SimpleNamespace(mode_control_selector=".m", fast_mode_value="fast"))
        browser.page = SimpleNamespace(locator=Mock(return_value=SimpleNamespace(count=AsyncMock(return_value=1), first=root)))
        asyncio.run(browser.select_mode("fast"))
        radio.check.assert_awaited_once()

    def test_open_fails_fast_on_missing_selectors_before_navigation(self):
        browser = TrexsimBrowser(Path("."), "http://x", SimpleNamespace(editor_selector=""))
        browser.page = SimpleNamespace(goto=AsyncMock())
        with self.assertRaisesRegex(RuntimeError, "Set TREXSIM_EDITOR_SELECTOR"):
            asyncio.run(browser.open())
        browser.page.goto.assert_not_awaited()

    def test_open_reports_non_interactive_stdin(self):
        config = SimpleNamespace(editor_selector=".e", mode_control_selector=".m",
                                 simulate_button_selector=".s", result_selector=".r",
                                 error_selector=".err", complete_selector=".c")
        browser = TrexsimBrowser(Path("."), "http://x", config)
        browser.page = SimpleNamespace(goto=AsyncMock())
        browser._login_required = AsyncMock(return_value=True)
        browser._auto_login = AsyncMock(return_value=False)
        with patch("builtins.input", side_effect=EOFError):
            with self.assertRaisesRegex(RuntimeError, "stdin is not interactive"):
                asyncio.run(browser.open())
        self.assertEqual(browser._login_required.await_count, 2)

    def test_auto_login_fills_only_visible_trexsim_form(self):
        username, password, submit = SimpleNamespace(is_visible=AsyncMock(return_value=True), fill=AsyncMock()), \
            SimpleNamespace(is_visible=AsyncMock(return_value=True), fill=AsyncMock()), \
            SimpleNamespace(is_visible=AsyncMock(return_value=True), click=AsyncMock())
        users = SimpleNamespace(count=AsyncMock(return_value=1), nth=Mock(return_value=username))
        passwords = SimpleNamespace(count=AsyncMock(return_value=1), nth=Mock(return_value=password))
        submits = SimpleNamespace(count=AsyncMock(return_value=1), nth=Mock(return_value=submit))
        form = SimpleNamespace(locator=Mock(return_value=submits))
        password.locator = Mock(return_value=form)
        page = SimpleNamespace(url="https://www.trexsim.com/login", locator=Mock(side_effect=[users, passwords]))
        browser = TrexsimBrowser(Path("."), "", SimpleNamespace())
        browser.page = page
        with patch.dict(os.environ, {"TREXSIM_USERNAME":"test-user", "TREXSIM_PASSWORD":"test-password"}):
            self.assertTrue(asyncio.run(browser._auto_login()))
        username.fill.assert_awaited_once_with("test-user")
        password.fill.assert_awaited_once_with("test-password")
        submit.click.assert_awaited_once()

    def test_wait_ignores_queued_and_stale_states(self):
        before = {"status": "success", "signature": "old", "error": ""}
        self.assertIsNone(completion_state(before, {"status": "created", "signature": "new"}))
        self.assertIsNone(completion_state(before, {"status": "success", "signature": "old", "error": ""}))
        self.assertIsNone(completion_state({"status": "error", "signature": "old", "error": "old error"},
                                           {"status": "error", "signature": "old", "error": "old error"}))
        self.assertEqual(completion_state(before, {"status": "failed", "signature": "new", "error": "bad alpha"}), "error")
        self.assertEqual(completion_state(before, {"status": "success", "signature": "new", "has_result": True}), "complete")
        self.assertEqual(completion_state(before, {"status": "success", "signature": "new", "has_result": False}), "incomplete")
        self.assertEqual(completion_state(before, {"status": None, "signature": "new", "has_result": True, "busy": False}), "complete")

    def test_saved_result_survives_a_failed_retry(self):
        candidate = Candidate(name="test", family="test", thesis="test", lookback=1, fields=["ret1"],
                              code="alpha = ret1", failure_mode="test")
        with tempfile.TemporaryDirectory() as directory:
            store = Store(Path(directory) / "test.sqlite3")
            ident = store.add(candidate, "fingerprint", validation={"errors": [], "warnings": ["timing check"]})
            alpha_id = next(row["alpha_id"] for row in store.rows() if row["id"] == ident)
            with self.assertRaises(ValueError):
                store.add(candidate, "fingerprint")
            self.assertEqual(len(store.rows()), 1)
            other = Store(Path(directory) / "other" / "experiments.db")
            other_ident = other.add(candidate, "fingerprint")
            other_row = next(row for row in other.rows() if row["id"] == other_ident)
            self.assertEqual(other_row["alpha_id"], alpha_id)
            other.close()
            raw_result = {"text": "original result", "raw_result_text": "IR\n0.12",
                          "raw_context": {"stats_data": {"metrics": {"ir": 0.12}}},
                          "raw_context_text": '{"stats_data":{"metrics":{"ir":0.12}}}'}
            store.update(ident, "awaiting_review", raw_result, "initial rejection")
            child = candidate.model_copy(update={"parent_candidate_id": ident,
                                                  "mutation_history": ["rejected for weak IR"],
                                                  "prompt_version": "alpha-v2", "prompt_hash": "abc123",
                                                  "model_used": "hosted-model-x"})
            child_id = store.add(child, "child-fingerprint")
            child_row = next(row for row in store.rows() if row["id"] == child_id)
            self.assertEqual(child_row["simulation_status"], "not_started")
            self.assertEqual(child_row["parent_id"], ident)
            self.assertEqual(json.loads(child_row["mutation_history"]), ["rejected for weak IR"])
            child_metadata = json.loads(child_row["candidate"])
            self.assertEqual(child_metadata["prompt_version"], "alpha-v2")
            self.assertEqual(child_metadata["prompt_hash"], "abc123")
            self.assertEqual(child_metadata["model_used"], "hosted-model-x")
            self.assertEqual(json.loads(store.rows()[0]["validation"]),
                             {"errors": [], "warnings": ["timing check"]})
            persisted = json.loads(store.rows()[0]["result"])
            self.assertEqual(persisted["raw_result_text"], "IR\n0.12")
            self.assertEqual(persisted["raw_context_text"], raw_result["raw_context_text"])
            self.assertEqual(persisted["raw_context"], raw_result["raw_context"])
            self.assertTrue(store.approve_submission(ident))
            self.assertEqual(next(row for row in store.rows() if row["id"] == ident)["approval_status"], "approved")
            self.assertTrue(store.claim_submission(ident))
            self.assertTrue(store.mark_submission_attempted(ident))
            submitted_row = next(row for row in store.rows() if row["id"] == ident)
            self.assertEqual(submitted_row["submission_status"], "attempted")
            self.assertIsNotNone(submitted_row["submission_timestamp"])
            self.assertFalse(store.claim_submission(ident))
            second = store.add(candidate, "second-fingerprint", "awaiting_review")
            self.assertEqual(next(row for row in store.rows() if row["id"] == second)["approval_status"], "pending")
            self.assertTrue(store.approve_submission(second))
            self.assertTrue(store.claim_submission(second))
            self.assertTrue(store.mark_submission_attempted(second))
            store.update(second, "submission_confirmed", submission_status="confirmed")
            confirmed_row = next(row for row in store.rows() if row["id"] == second)
            self.assertEqual(confirmed_row["submission_status"], "confirmed")
            self.assertIsNotNone(confirmed_row["submission_timestamp"])
            failure = SimulationFailure("run failed", {"text": "error text"}, "incomplete")
            store.update(ident, "failed", failure.result, str(failure), simulation_status=failure.simulation_status)
            self.assertEqual(next(row for row in store.rows() if row["id"] == ident)["simulation_status"], "incomplete")
            self.assertEqual(json.loads(store.rows()[0]["result"])["text"], "error text")
            store.update(ident, "failed", rejection="retry could not start")
            self.assertEqual(json.loads(store.rows()[0]["result"])["text"], "error text")
            store.update(ident, "generated")
            self.assertEqual(store.rows()[0]["rejection"], "retry could not start")
            store.close()

    def test_validation_and_causality(self):
        self.assertEqual(validate("x = ts_mean(ret1, 5)\nalpha = cs_rank(x)"), [])
        self.assertTrue(any("unknown identifier 'fake_field'" in e for e in validate("alpha = fake_field")))
        self.assertTrue(any("unsupported function 'fake_op()'" in e for e in validate("alpha = fake_op(ret1)")))
        self.assertTrue(any("undeclared field used: ret1" in e for e in validate("alpha = ret1", [])))
        self.assertTrue(any("exactly once" in e for e in validate("alpha = ret1\nalpha = ret2")))
        self.assertTrue(any("syntax error" in e for e in validate("alpha = (")))
        self.assertEqual(validate("x = ret1\nalpha=cs_rank(x)"), [])
        self.assertTrue(any("last non-comment line" in e for e in validate("alpha = ret1\nx = ret2")))
        self.assertTrue(any("missing final 'alpha" in e for e in validate("x = ret1")))
        self.assertTrue(any("used before assignment" in e for e in validate("x = later\nlater = ret1\nalpha = x")))
        self.assertTrue(any("unsupported expression 'ListComp'" in e for e in validate("x = [ret1 for i in ret1]\nalpha = ret1")))
        limits = SimpleNamespace(max_formula_chars=10, max_formula_lines=3, max_ast_nodes=8, max_ast_depth=8)
        self.assertTrue(any("maximum length" in e for e in validate("alpha = ret1 + ret1", config=limits)))
        limits = SimpleNamespace(max_formula_chars=100, max_formula_lines=3, max_ast_nodes=8, max_ast_depth=8)
        self.assertTrue(any("maximum complexity" in e for e in validate("alpha = ts_mean(ret1, 5)", config=limits)))
        self.assertTrue(any("forward-looking" in e for e in validate("x = ts_delay(ret1, -1)\nalpha = x")))
        self.assertEqual(lookback("x = ts_mean(ret1, 25)\nalpha = x"), 25)

    def test_duplicate_formula_detection_ignores_local_names(self):
        first = {"id": 1, "code": "signal = ts_mean(ret1, 5)\nalpha = cs_rank(signal)"}
        second = "momentum = ts_mean(ret1, 5)\nalpha = cs_rank(momentum)"
        self.assertEqual(duplicate_match(second, [first]), first)
        self.assertIsNone(duplicate_match(second, [first], exclude_id=1))
        self.assertEqual(parameter_family_fingerprint("x = ts_mean(ret1, 5)\nalpha = cs_rank(x)"),
                         parameter_family_fingerprint("signal = ts_mean(ret1, 20)\nalpha = cs_rank(signal)"))

    def test_timing_warnings_are_non_blocking(self):
        code = "event = trading_days_until_next_earnings_announcement\nx = ts_delay(ret1, 0)\nalpha = x"
        self.assertEqual(validate(code), [])
        warnings = timing_warnings(code)
        self.assertTrue(any("point-in-time" in warning for warning in warnings))
        self.assertTrue(any("offset is zero" in warning for warning in warnings))

    def test_evaluation_and_correlation(self):
        self.assertEqual(Config().min_ir, 0.071)
        self.assertEqual(Config().max_revisions, 10)
        self.assertEqual(Config().initial_alpha_count, 20)
        self.assertIsNone(Config().max_correlation)
        cfg = Config(min_ir=0.07, max_drawdown=30, max_turnover=3)
        raw = {"status": "success", "settings": {"mode": "os_slow"},
               "metrics": {"ir": "0.1", "dd": "10", "tvr": "1", "ret": "0.04",
                           "fitness": "0.22", "cs": "0.3", "ir_tvr": "0.1", "extra_metric": "2.5"},
               "text": "original", "simulation_status": "completed", "submission_status": "confirmed",
               "raw_context": {"stats_data": {"untouched": "raw"}},
               "raw_context_text": "{\"stats_data\":{\"untouched\":\"raw\"}}"}
        normalized = normalize_result(raw)
        self.assertEqual(normalized["mode"], "slow")
        self.assertEqual(normalized["text"], "original")
        self.assertEqual(normalized["raw_context"]["stats_data"]["untouched"], "raw")
        self.assertEqual(normalized["raw_context_text"], raw["raw_context_text"])
        self.assertEqual(normalized["simulation_status"], "completed")
        self.assertEqual(normalized["submission_status"], "confirmed")
        self.assertTrue(evaluate(normalized, cfg)[0])
        low_ir = normalize_result({"status": "success", "mode": "slow",
                                  "metrics": {"ir": 0.05, "ret": 0.02, "dd": 10, "tvr": 1, "irTvr": 0.05}})
        self.assertIn("ir 0.05 below 0.07", evaluate(low_ir, cfg)[1])
        high_turnover = normalize_result({"status": "success", "mode": "slow",
                                          "metrics": {"ir": 0.1, "ret": 0.02, "dd": 10, "tvr": 4, "irTvr": 0.05}})
        self.assertIn("tvr 4.0 above 3", evaluate(high_turnover, Config(max_turnover=3))[1])
        missing_turnover = normalize_result({"status": "success", "mode": "slow",
                                             "metrics": {"ir": 0.1, "ret": 0.02, "dd": 10, "irTvr": 0.05}})
        self.assertIn("missing tvr", evaluate(missing_turnover, Config(max_turnover=3))[1])
        self.assertNotIn("missing tvr", evaluate(missing_turnover, Config())[1])
        high_drawdown = normalize_result({"status": "success", "mode": "slow",
                                          "metrics": {"ir": 0.1, "ret": 0.02, "dd": 31, "tvr": 1, "irTvr": 0.1}})
        self.assertIn("dd 31.0 above 30", evaluate(high_drawdown, Config(max_drawdown=30))[1])
        missing_drawdown = normalize_result({"status": "success", "mode": "slow",
                                             "metrics": {"ir": 0.1, "ret": 0.02, "tvr": 1, "irTvr": 0.1}})
        self.assertIn("missing dd", evaluate(missing_drawdown, Config(max_drawdown=30))[1])
        self.assertNotIn("missing dd", evaluate(missing_drawdown, Config())[1])
        missing_ir = normalize_result({"status": "success", "mode": "slow",
                                       "metrics": {"ret": 0.02, "dd": 10, "tvr": 1, "irTvr": 0.05}})
        self.assertIn("missing ir", evaluate(missing_ir, Config())[1])
        self.assertEqual(normalized["metrics"]["fitness"], 0.22)
        self.assertEqual(normalized["metrics"]["extra_metric"], 2.5)
        fitness_config = Config(min_fitness=0.3)
        self.assertIn("fitness 0.22 below 0.3", evaluate(normalized, fitness_config)[1])
        no_fitness = normalize_result({"status": "success", "mode": "slow",
                                       "metrics": {"ir": 0.1, "ret": 0.02, "dd": 10, "tvr": 1, "irTvr": 0.05}})
        self.assertIn("missing fitness", evaluate(no_fitness, fitness_config)[1])
        metric_config = Config(metric_minimums={"return_stability": 0.5, "portfolio_contribution": 0.01},
                               metric_maximums={"oos_ir": 0.2})
        extra_metrics = normalize_result({"status": "success", "mode": "slow", "metrics": {
            "ir": 0.1, "ret": 0.02, "dd": 10, "tvr": 1, "irTvr": 0.05,
            "return_stability": "0.7", "oos_ir": "0.1", "portfolio_contribution": "0.02"}})
        self.assertTrue(evaluate(extra_metrics, metric_config)[0])
        self.assertIn("missing configured metric return_stability", evaluate(no_fitness, metric_config)[1])
        correlated = normalize_result({"status": "success", "mode": "slow", "metrics": {
            "ir": 0.1, "ret": 0.02, "dd": 10, "tvr": 1, "irTvr": 0.05, "maxCorrelation": 0.9}})
        self.assertIn("candidate correlation 0.900 exceeds 0.8",
                      evaluate(correlated, Config(max_correlation=0.8))[1])
        incomplete = normalize_result({"status": "success", "metrics": {"ir": 0.1, "dd": 10, "tvr": 1, "irTvr": 0.1}})
        self.assertIn("missing ret", evaluate(incomplete, cfg, require_slow=False)[1])
        missing = normalize_result({"metrics": {"ir": "0.2", "tvr": "1"}})
        self.assertIsNone(missing["metrics"]["irTvr"])
        self.assertIsNone(missing["metrics"]["dd"])

    def test_result_comparison_uses_parent_and_actual_prior_metrics(self):
        result = {"status": "success", "mode": "fast", "settings": {"region": "us", "universe": "liquid",
                  "neutralization": "sector", "delay": 1}, "metrics": {"ir": 0.15, "fitness": 0.3},
                  "simresdata": [{"data": [{"timestamps": i, "dailypnl": i} for i in range(1, 5)]}]}
        rows = [{"id": 2, "alpha_id": "parent", "result": json.dumps({
            "status": "success", "mode": "fast", "settings": {"region": "us", "universe": "liquid",
            "neutralization": "sector", "delay": 1}, "metrics": {"ir": 0.1, "fitness": 0.25},
            "simresdata": [{"data": [{"timestamps": i, "dailypnl": i} for i in range(1, 5)]}]})}]
        comparison = compare_with_history(result, rows, parent_id=2)[0]
        self.assertTrue(comparison["is_parent"])
        self.assertTrue(comparison["settings_match"])
        self.assertAlmostEqual(comparison["metric_deltas"]["ir"], 0.05)
        self.assertEqual(comparison["daily_pnl_correlation"], 1.0)
        self.assertAlmostEqual(pearson({"a": 1, "b": 2, "c": 3}, {"a": 2, "b": 4, "c": 6}), 1)

    def test_submission_requires_explicit_phrase(self):
        row = {"id": 7, "status": "awaiting_review", "code": "alpha = ret1",
               "result": '{"status":"success","mode":"fast","metrics":{"ir":0.1,"ret":0.05,"dd":10,"tvr":1,"irTvr":0.1}}'}
        eligible = queue([row], Config(score_weights={"ir": 1, "ret": 1}))
        self.assertEqual(approve(eligible, 7, "SUBMIT 7").row, row)
        with self.assertRaises(PermissionError):
            approve(eligible, 7, "yes")
        with self.assertRaises(PermissionError):
            ApprovedSubmission(row)
        with self.assertRaises(PermissionError):
            asyncio.run(simulate(Config(), "alpha = ret1", "slow"))

    def test_queue_scores_only_hard_constraint_eligible_candidates(self):
        def row(ident, ir, tvr):
            return {"id": ident, "status": "awaiting_review", "name": str(ident), "code": "alpha = ret1",
                    "result": json.dumps({"status": "success", "mode": "fast", "metrics": {
                        "ir": ir, "ret": 0.02, "dd": 10, "tvr": tvr, "irTvr": 0.1}})}
        cfg = Config(max_turnover=2, score_weights={"ir": 1, "tvr": -0.1})
        ranked = queue([row(1, 0.2, 1), row(2, 0.3, 3)], cfg)
        self.assertEqual([item[0]["id"] for item in ranked], [1])
        self.assertAlmostEqual(ranked[0][1]["researchScore"], 0.1)
        with self.assertRaisesRegex(RuntimeError, "besides in-sample IR"):
            queue([row(1, 0.2, 1)], Config(score_weights={"ir": 1}))

    def test_queue_tracks_parameter_sensitivity_from_trexsim_runs(self):
        rows = []
        for ident, lookback, ir in ((1, 5, 0.1), (2, 20, 0.15)):
            code = f"signal = ts_mean(ret1, {lookback})\nalpha = cs_rank(signal)"
            rows.append({"id": ident, "status": "awaiting_review", "name": str(ident), "code": code,
                         "fingerprint": str(ident), "result": json.dumps({"status": "success", "mode": "fast",
                             "metrics": {"ir": ir, "ret": 0.02, "dd": 10, "tvr": 1, "irTvr": 0.1}})})
        ranked = queue(rows, Config(score_weights={"ir": 1, "parameter_ir_range": -1}))
        self.assertEqual(ranked[0][1]["parameter_variant_count"], 1)
        self.assertAlmostEqual(ranked[0][1]["parameter_ir_range"], 0.05)

    def test_declared_fields_checked_only_on_valid_code(self):
        self.assertTrue(any("unknown declared field: bogus_field" in e
                            for e in validate("alpha = ret1", ["ret1", "bogus_field"])))
        syntax_errors = validate("alpha = ret1 +", ["bogus1", "bogus2"])
        self.assertTrue(any("syntax error" in e for e in syntax_errors))
        self.assertFalse(any("unknown declared field" in e for e in syntax_errors))

    def test_lookback_accepts_float_windows(self):
        self.assertEqual(lookback("alpha = ts_mean(ret1, 5.0)"), 5)
        self.assertEqual(lookback("alpha = ts_mean(ret1, 25)"), 25)
        self.assertEqual(lookback("alpha = ret1"), 1)

    def test_metrics_without_cutoffs_are_optional(self):
        result = normalize_result({"status": "success", "mode": "slow",
                                   "metrics": {"ir": 0.1, "ret": 0.02}})
        reasons = evaluate(result, Config(), require_slow=False)[1]
        self.assertEqual(reasons, [])
        reasons = evaluate(result, Config(min_ir=0.07, max_turnover=3), require_slow=False)[1]
        self.assertIn("missing tvr", reasons)
        self.assertNotIn("missing ir", reasons)
        self.assertNotIn("missing ret", reasons)

    def test_rejection_is_preserved_unless_explicitly_cleared(self):
        candidate = Candidate(name="t", family="f", thesis="t", lookback=1, fields=["ret1"],
                              code="alpha = ret1", failure_mode="x")
        with tempfile.TemporaryDirectory() as directory:
            store = Store(Path(directory) / "test.sqlite3")
            ident = store.add(candidate, "fp")
            store.update(ident, "rejected", rejection="low IR")
            store.update(ident, "rejected", rejection="")
            self.assertEqual(store.rows()[0]["rejection"], "low IR")
            store.update(ident, "awaiting_review", rejection="")
            self.assertEqual(store.rows()[0]["rejection"], "low IR")
            store.update(ident, "awaiting_review", rejection="new reason", clear_rejection=True)
            self.assertEqual(store.rows()[0]["rejection"], "new reason")
            store.close()

    def test_approval_status_resets_on_rejection(self):
        candidate = Candidate(name="t", family="f", thesis="t", lookback=1, fields=["ret1"],
                              code="alpha = ret1", failure_mode="x")
        with tempfile.TemporaryDirectory() as directory:
            store = Store(Path(directory) / "test.sqlite3")
            ident = store.add(candidate, "fp", "awaiting_review")
            self.assertEqual(store.rows()[0]["approval_status"], "pending")
            self.assertTrue(store.approve_submission(ident))
            self.assertEqual(store.rows()[0]["approval_status"], "approved")
            store.update(ident, "rejected", rejection="failed a cutoff")
            self.assertEqual(store.rows()[0]["approval_status"], "not_requested")
            store.close()

    def test_simulator_exports_simulation_failure(self):
        import simulator
        self.assertIs(simulator.SimulationFailure, SimulationFailure)

    def test_pnl_series_skips_malformed_rows(self):
        from correlation import pnl_series
        series = pnl_series([{"timestamps": "a", "dailypnl": 1.5},
                             {"timestamps": "b", "dailypnl": "not-a-number"},
                             {"timestamps": "c", "dailypnl": None},
                             "junk",
                             {"timestamps": "d", "dailypnl": 2}])
        self.assertEqual(series, {"a": 1.5, "d": 2.0})

    def test_normalize_result_removes_duplicate_alias_keys(self):
        normalized = normalize_result({"status": "success", "metrics": {
            "IR": "0.1", "Return": "0.02", "book_size": "1.0x1.0", "num_stocks": "100",
            "liquidity": "50", "max_correlation": 0.4}})
        metrics = normalized["metrics"]
        self.assertEqual(metrics["ir"], 0.1)
        self.assertEqual(metrics["ret"], 0.02)
        self.assertNotIn("IR", metrics)
        self.assertNotIn("Return", metrics)
        self.assertNotIn("book_size", metrics)
        self.assertNotIn("num_stocks", metrics)
        self.assertNotIn("liquidity", metrics)
        self.assertNotIn("max_correlation", metrics)
        self.assertEqual(metrics["maxCorrelation"], 0.4)

    def test_parse_reference_db_reads_ir_column(self):
        from alpha_forge import parse_reference_db
        content = ("# db\n\n## Alpha 123\n\n"
                   "| Metric | Other |\n|---:|---:|\n| 999 | 1 |\n\n"
                   "| IR | Ret | TVR |\n|---:|---:|---:|\n| 0.123 | 0.05 | 0.3 |\n\n"
                   "```python\nalpha = ret1\n```\n\n"
                   "## Alpha 456\n\nno table here\n\n```python\nalpha = ret2\n```\n")
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "db.md"
            path.write_text(content, encoding="utf-8")
            rows = parse_reference_db(path)
        by_name = {row["name"]: row for row in rows}
        self.assertEqual(by_name["123"]["ir"], 0.123)
        self.assertIsNone(by_name["456"]["ir"])

    def test_config_reports_invalid_json(self):
        with patch.dict(os.environ, {"METRIC_MINIMUMS_JSON": "{not json"}):
            with self.assertRaisesRegex(ValueError, "METRIC_MINIMUMS_JSON must be valid JSON"):
                Config.load()
        with patch.dict(os.environ, {"SCORE_WEIGHTS_JSON": "[]"}):
            with self.assertRaisesRegex(ValueError, "SCORE_WEIGHTS_JSON must be a JSON object"):
                Config.load()

    def test_json_mode_toggle(self):
        with patch.dict(os.environ, {"LLM_JSON_MODE": "0"}):
            self.assertFalse(Config.load().json_mode)
        with patch.dict(os.environ, {"LLM_JSON_MODE": "1"}):
            self.assertTrue(Config.load().json_mode)

    def test_approve_distinguishes_unknown_id_from_bad_phrase(self):
        row = {"id": 7, "status": "awaiting_review", "code": "alpha = ret1",
               "result": '{"status":"success","mode":"fast","metrics":{"ir":0.1,"ret":0.05,"dd":10,"tvr":1,"irTvr":0.1}}'}
        eligible = queue([row], Config(score_weights={"ir": 1, "ret": 1}))
        with self.assertRaisesRegex(RuntimeError, "not in the approval queue"):
            approve(eligible, 99, "SUBMIT 99")
        with self.assertRaises(PermissionError):
            approve(eligible, 7, "SUBMIT 8")

    def test_markdown_export_summarizes_metrics(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "experiments.md"
            row = {"id": 1, "name": "n", "family": "f", "status": "awaiting_review",
                   "code": "alpha = ret1", "thesis": "t", "parent_id": None,
                   "mutation_history": "[]", "validation": "{}", "rejection": "",
                   "simulation_status": "completed", "approval_status": "pending",
                   "submission_status": "not_submitted", "submission_timestamp": None,
                   "candidate": json.dumps({"thesis": "t"}),
                   "result": json.dumps({"status": "success", "mode": "fast",
                                         "metrics": {"ir": 0.1, "ret": 0.05},
                                         "simresdata": [{"data": [{"timestamps": 1, "dailypnl": 1}]}]})}
            export_markdown([row], path)
            text = path.read_text(encoding="utf-8")
        self.assertIn('"ir": 0.1', text)
        self.assertNotIn("simresdata", text)

    def test_loop_qualification_and_failure_helpers(self):
        from loop import is_infra_failure, parse_json, qualifies
        passing = {"eligible": True, "result": {"metrics": {"ir": 0.07}}}
        self.assertTrue(qualifies(passing, 0.07))
        self.assertFalse(qualifies({"eligible": True, "result": {"metrics": {"ir": 0.069}}}, 0.07))
        self.assertFalse(qualifies({"eligible": False, "result": {"metrics": {"ir": 0.5}}}, 0.07))
        self.assertFalse(qualifies({"eligible": True, "result": {"metrics": {"ir": None}}}, 0.07))
        self.assertFalse(qualifies({"eligible": True, "result": {"metrics": {"ir": True}}}, 0.07))
        self.assertTrue(is_infra_failure("RuntimeError: Set TREXSIM_EDITOR_SELECTOR after inspecting"))
        self.assertTrue(is_infra_failure("RuntimeError: Login is still required; finish signing in"))
        self.assertFalse(is_infra_failure("ValueError: candidate failed validation"))
        self.assertFalse(is_infra_failure("SimulationFailure: Trexsim simulation failed: syntax error"))
        self.assertIsNone(parse_json("not json"))
        self.assertEqual(parse_json('{"id": 1}'), {"id": 1})

    def _llm_response(self, content, finish_reason="stop"):
        return self._raw_response({"choices": [{"finish_reason": finish_reason,
                                                "message": {"role": "assistant", "content": content}}]})

    def _ollama_response(self, content, done_reason="stop"):
        return self._raw_response({"message": {"role": "assistant", "content": content},
                                   "done_reason": done_reason})

    def _raw_response(self, body):
        response = Mock()
        response.__enter__ = Mock(return_value=Mock(read=Mock(return_value=json.dumps(body).encode())))
        response.__exit__ = Mock(return_value=False)
        return response

    def test_llm_client_handles_reasoning_model_null_content(self):
        from llm_client import LLMError, generate
        config = Config(api_key="k", api_base_url="http://x/v1", model="m", retries=0, timeout=5)
        with patch("llm_client.urllib.request.urlopen",
                   return_value=self._llm_response(None, finish_reason="length")):
            with self.assertRaisesRegex(LLMError, "truncated at LLM_MAX_TOKENS"):
                generate(config, "prompt")
        with patch("llm_client.urllib.request.urlopen",
                   return_value=self._llm_response(None, finish_reason="stop")):
            with self.assertRaisesRegex(LLMError, "no usable content"):
                generate(config, "prompt")

    def test_llm_client_accepts_valid_candidate_json(self):
        from llm_client import generate
        payload = json.dumps({"candidates": [{"name": "n", "family": "f", "thesis": "t", "lookback": 5,
                                              "fields": ["ret1"], "code": "alpha = ret1",
                                              "failure_mode": "x"}]})
        config = Config(api_key="k", api_base_url="http://x/v1", model="m", retries=0, timeout=5)
        with patch("llm_client.urllib.request.urlopen", return_value=self._llm_response(payload)):
            candidate = generate(config, "prompt")
        self.assertEqual(candidate.name, "n")
        self.assertEqual(candidate.model_used, "m")
        self.assertEqual(len(candidate.prompt_hash), 64)

    def test_llm_client_accepts_bare_candidate_without_envelope(self):
        from llm_client import generate
        payload = json.dumps({"name": "n", "family": "f", "thesis": "t", "lookback": 5,
                              "fields": ["ret1"], "code": "alpha = ret1", "failure_mode": "x"})
        config = Config(api_key="k", api_base_url="http://x/v1", model="m", retries=0, timeout=5)
        with patch("llm_client.urllib.request.urlopen", return_value=self._llm_response(payload)):
            candidate = generate(config, "prompt")
        self.assertEqual(candidate.code, "alpha = ret1")

    def test_reconcile_fields_completes_and_cleans_declarations(self):
        from validator import reconcile_fields
        corrected, notes = reconcile_fields("alpha = cs_rank(ret1) * subindustry", ["ret1", "bogus_field"])
        self.assertIn("ret1", corrected)
        self.assertIn("subindustry", corrected)
        self.assertNotIn("bogus_field", corrected)
        self.assertEqual(len(notes), 2)
        clean, clean_notes = reconcile_fields("alpha = ret1", ["ret1"])
        self.assertEqual(clean, ["ret1"])
        self.assertEqual(clean_notes, [])
        broken, broken_notes = reconcile_fields("alpha = (", ["ret1"])
        self.assertEqual(broken, ["ret1"])
        self.assertEqual(broken_notes, [])

    def test_research_cli_auto_raises_understated_lookback(self):
        from main import main as cli
        candidate = Candidate(name="n", family="f", thesis="t", lookback=1, fields=["ret1"],
                              code="signal = ts_mean(ret1, 5)\nalpha = signal", failure_mode="x")
        with tempfile.TemporaryDirectory() as directory:
            database = str(Path(directory) / "experiments.db")
            with patch.dict(os.environ, {"RESEARCH_DB": database}), \
                    patch("main.research", return_value=candidate), \
                    patch("main.export_candidates"):
                buffer = io.StringIO()
                with redirect_stdout(buffer):
                    exit_code = cli(["research"])
            self.assertEqual(exit_code, 0)
            payload = json.loads(buffer.getvalue())
            store = Store(Path(directory) / "experiments.db")
            row = next(r for r in store.rows() if r["id"] == payload["id"])
            meta = json.loads(row["candidate"])
            validation = json.loads(row["validation"])
            store.close()
        self.assertEqual(row["status"], "generated")
        self.assertEqual(meta["lookback"], 5)
        self.assertEqual(validation["errors"], [])
        self.assertTrue(any("raised to 5" in w for w in validation["warnings"]))
        self.assertTrue(any("raised automatically" in a for a in meta["assumptions"]))

    def test_llm_backend_config(self):
        with patch.dict(os.environ, {"LLM_BACKEND": ""}):
            self.assertEqual(Config.load().backend, "openai")
        with patch.dict(os.environ, {"LLM_BACKEND": "Ollama"}):
            self.assertEqual(Config.load().backend, "ollama")
        with patch.dict(os.environ, {"LLM_BACKEND": "bedrock"}):
            with self.assertRaisesRegex(ValueError, "LLM_BACKEND"):
                Config.load()

    def test_llm_client_ollama_backend(self):
        from llm_client import generate
        payload = json.dumps({"candidates": [{"name": "n", "family": "f", "thesis": "t", "lookback": 5,
                                              "fields": ["ret1"], "code": "alpha = ret1",
                                              "failure_mode": "x"}]})
        config = Config(api_key="", backend="ollama", api_base_url="http://localhost:11434/v1",
                        model="qwen3:8b", retries=0, timeout=5)
        captured = {}

        def fake_urlopen(request, timeout=None):
            captured["url"] = request.full_url
            captured["body"] = json.loads(request.data)
            captured["auth"] = request.get_header("Authorization")
            return self._ollama_response(payload)

        with patch("llm_client.urllib.request.urlopen", side_effect=fake_urlopen):
            candidate = generate(config, "prompt")
        self.assertEqual(candidate.code, "alpha = ret1")
        self.assertEqual(captured["url"], "http://localhost:11434/api/chat")
        self.assertEqual(captured["body"]["model"], "qwen3:8b")
        self.assertEqual(captured["body"]["format"], "json")
        self.assertEqual(captured["body"]["options"]["num_predict"], 1600)
        self.assertEqual(captured["body"]["options"]["num_ctx"], 8192)
        self.assertIsNone(captured["auth"])
        self.assertIs(captured["body"]["think"], False)

    def test_llm_client_ollama_detects_truncation(self):
        from llm_client import LLMError, generate
        config = Config(api_key="", backend="ollama", api_base_url="http://localhost:11434",
                        model="qwen3:8b", retries=0, timeout=5, max_tokens=500)
        with patch("llm_client.urllib.request.urlopen",
                   return_value=self._ollama_response(None, done_reason="length")):
            with self.assertRaisesRegex(LLMError, "truncated at LLM_MAX_TOKENS=500"):
                generate(config, "prompt")

    def test_llm_client_retries_connection_drops(self):
        import http.client
        from llm_client import LLMError, generate
        config = Config(api_key="k", api_base_url="http://x/v1", model="m", retries=1, timeout=5)
        with patch("llm_client.urllib.request.urlopen",
                   side_effect=http.client.RemoteDisconnected("connection closed")):
            with self.assertRaisesRegex(LLMError, "LLM request failed after 2 attempts"):
                generate(config, "prompt")

    def test_llm_client_salvages_fenced_json(self):
        from llm_client import generate
        payload = json.dumps({"candidates": [{"name": "n", "family": "f", "thesis": "t", "lookback": 5,
                                              "fields": ["ret1"], "code": "alpha = ret1",
                                              "failure_mode": "x"}]})
        fenced = "Here is the candidate:\n```json\n" + payload + "\n```"
        config = Config(api_key="k", api_base_url="http://x/v1", model="m", retries=0, timeout=5)
        with patch("llm_client.urllib.request.urlopen", return_value=self._llm_response(fenced)):
            candidate = generate(config, "prompt")
        self.assertEqual(candidate.code, "alpha = ret1")
        trailing = payload + "\nHope this helps with your research!"
        with patch("llm_client.urllib.request.urlopen", return_value=self._llm_response(trailing)):
            candidate = generate(config, "prompt")
        self.assertEqual(candidate.code, "alpha = ret1")

    def test_llm_client_accepts_complete_json_despite_length_finish(self):
        from llm_client import generate
        payload = json.dumps({"candidates": [{"name": "n", "family": "f", "thesis": "t", "lookback": 5,
                                              "fields": ["ret1"], "code": "alpha = ret1",
                                              "failure_mode": "x"}]})
        config = Config(api_key="k", api_base_url="http://x/v1", model="m", retries=0, timeout=5)
        with patch("llm_client.urllib.request.urlopen",
                   return_value=self._llm_response(payload, finish_reason="length")):
            candidate = generate(config, "prompt")
        self.assertEqual(candidate.name, "n")

    def test_research_prompt_includes_user_direction(self):
        from researcher import research as run_research
        captured = {}

        def fake_generate(config, prompt, **kwargs):
            captured["prompt"] = prompt
            return Candidate(name="n", family="f", thesis="t", lookback=1, fields=["ret1"],
                             code="alpha = ret1", failure_mode="x")

        config = Config(api_key="k", reviewer_model="", themes=("momentum-reversal",))
        with patch("researcher.generate", side_effect=fake_generate):
            run_research(config, [], instruction="  focus on pairs within subindustry ")
        self.assertIn("User direction: focus on pairs within subindustry.", captured["prompt"])
        with patch("researcher.generate", side_effect=fake_generate):
            run_research(config, [], instruction="   ")
        self.assertNotIn("User direction:", captured["prompt"])

    def test_research_cli_passes_prompt_instruction(self):
        from main import main as cli
        candidate = Candidate(name="n", family="f", thesis="t", lookback=1, fields=["ret1"],
                              code="alpha = ret1", failure_mode="x")
        with tempfile.TemporaryDirectory() as directory:
            database = str(Path(directory) / "experiments.db")
            with patch.dict(os.environ, {"RESEARCH_DB": database}), \
                    patch("main.research", return_value=candidate) as mocked, \
                    patch("main.export_candidates"):
                with redirect_stdout(io.StringIO()):
                    exit_code = cli(["research", "--prompt", "focus on ETFs"])
            store = Store(Path(directory) / "experiments.db")
            rows = store.rows()
            store.close()
        self.assertEqual(exit_code, 0)
        self.assertEqual(mocked.call_args.kwargs.get("instruction"), "focus on ETFs")
        self.assertEqual(len(rows), 1)

    def test_loop_passes_prompt_to_research(self):
        from loop import main as loop_main
        failed = Mock(returncode=1, stdout="", stderr="boom")
        with patch("loop.Config.load", return_value=Config(api_key="k", initial_alpha_count=1)), \
                patch("loop.run_cli", return_value=failed) as runner:
            with redirect_stderr(io.StringIO()):
                exit_code = loop_main(["--fresh", "--prompt", "focus on pairs"])
        self.assertEqual(exit_code, 1)
        self.assertEqual(runner.call_args.args, ("research", "--fresh", "--prompt", "focus on pairs"))

    def test_loop_seeds_from_stored_alpha_and_revises_best(self):
        from loop import main as loop_main
        created = lambda i: Mock(returncode=0, stdout=json.dumps({"id": i, "candidate": {"name": f"a{i}"}}), stderr="")
        ran = lambda i, ir: Mock(returncode=0, stdout=json.dumps(
            {"id": i, "eligible": False, "reasons": ["low"], "result": {"metrics": {"ir": ir}}}), stderr="")
        outputs = [created(10), ran(10, 0.05), created(11), ran(11, 0.01), created(12), ran(12, 0.02)]
        with patch("loop.Config.load", return_value=Config(api_key="k", initial_alpha_count=1, max_revisions=2)), \
                patch("loop.pick_sources", return_value=[77]), \
                patch("loop.run_cli", side_effect=outputs) as runner, patch("loop.ProgressWindow"):
            with redirect_stderr(io.StringIO()), redirect_stdout(io.StringIO()):
                self.assertEqual(loop_main(["--pause", "0"]), 1)
        research_calls = [c.args for c in runner.call_args_list if c.args[0] == "research"]
        self.assertEqual(research_calls, [("research", "--seed-id", "77"), ("research", "--parent-id", "10"),
                                          ("research", "--parent-id", "10")])

    def test_loop_requires_api_key_backend(self):
        from loop import main as loop_main
        with patch("loop.Config.load", return_value=Config(api_key="", backend="openai")), \
                patch("loop.run_cli") as runner, redirect_stderr(io.StringIO()):
            self.assertEqual(loop_main([]), 3)
        runner.assert_not_called()

    def test_loop_creates_batch_then_revises_only_failed_seed(self):
        from loop import main as loop_main
        cfg = Config(api_key="k", initial_alpha_count=1, max_revisions=1)
        responses = [
            Mock(returncode=0, stdout=json.dumps({"id": 10, "candidate": {"name": "seed"}}), stderr=""),
            Mock(returncode=1, stdout="", stderr="formula error"),
            Mock(returncode=0, stdout=json.dumps({"id": 11, "candidate": {"name": "revision"}}), stderr=""),
            Mock(returncode=0, stdout=json.dumps({"eligible": True, "result": {"metrics": {"ir": 0.1}}}), stderr=""),
        ]
        with patch("loop.Config.load", return_value=cfg), patch("loop.run_cli", side_effect=responses) as runner, \
                redirect_stdout(io.StringIO()):
            self.assertEqual(loop_main(["--fresh"]), 0)
        self.assertEqual(runner.call_args_list[0].args, ("research", "--fresh"))
        self.assertEqual(runner.call_args_list[2].args, ("research", "--parent-id", "10"))
        self.assertEqual(runner.call_args_list[3].args, ("simulate", "11", "--mode", "fast"))

    def test_simulate_infra_failure_does_not_store_rejection(self):
        from main import main as cli
        candidate = Candidate(name="n", family="f", thesis="t", lookback=1, fields=["ret1"],
                              code="alpha = ret1", failure_mode="x")
        with tempfile.TemporaryDirectory() as directory:
            database = str(Path(directory) / "experiments.db")
            with patch.dict(os.environ, {"RESEARCH_DB": database}), \
                    patch("main.research", return_value=candidate), \
                    patch("main.export_candidates"):
                with redirect_stdout(io.StringIO()):
                    cli(["research"])
            with patch.dict(os.environ, {"RESEARCH_DB": database}), \
                    patch("main.simulate", side_effect=RuntimeError("Set TREXSIM_EDITOR_SELECTOR after inspecting")):
                with redirect_stderr(io.StringIO()):
                    with self.assertRaisesRegex(RuntimeError, "Set TREXSIM_"):
                        cli(["simulate", "1", "--mode", "fast"])
            store = Store(Path(directory) / "experiments.db")
            row = store.rows()[-1]
            store.close()
        self.assertEqual(row["status"], "generated")
        self.assertEqual(row["rejection"], "")
        self.assertEqual(row["simulation_status"], "failed")

    def test_simulate_formula_failure_stores_rejection(self):
        from main import main as cli
        candidate = Candidate(name="n", family="f", thesis="t", lookback=1, fields=["ret1"],
                              code="alpha = ret1", failure_mode="x")
        failure = SimulationFailure("run failed", {"text": "error text"}, "incomplete")
        with tempfile.TemporaryDirectory() as directory:
            database = str(Path(directory) / "experiments.db")
            with patch.dict(os.environ, {"RESEARCH_DB": database}), \
                    patch("main.research", return_value=candidate), \
                    patch("main.export_candidates"):
                with redirect_stdout(io.StringIO()):
                    cli(["research"])
            with patch.dict(os.environ, {"RESEARCH_DB": database}), \
                    patch("main.simulate", side_effect=failure):
                with redirect_stderr(io.StringIO()):
                    with self.assertRaises(SimulationFailure):
                        cli(["simulate", "1", "--mode", "fast"])
            store = Store(Path(directory) / "experiments.db")
            row = store.rows()[-1]
            store.close()
        self.assertEqual(row["status"], "failed")
        self.assertIn("SimulationFailure: run failed", row["rejection"])
        self.assertEqual(row["simulation_status"], "incomplete")


if __name__ == "__main__":
    unittest.main()

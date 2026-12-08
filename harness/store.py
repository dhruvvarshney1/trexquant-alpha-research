"""Primary source of truth for experiment definitions, results, and workflow state."""
import json
import hashlib
import sqlite3
from datetime import datetime, timezone
from pathlib import Path


class Store:
    def __init__(self, path):
        if str(path) != ":memory:":
            Path(path).parent.mkdir(parents=True, exist_ok=True)
        self.db = sqlite3.connect(path)
        self.db.row_factory = sqlite3.Row
        self.db.execute("CREATE TABLE IF NOT EXISTS experiments (id INTEGER PRIMARY KEY, alpha_id TEXT UNIQUE, created TEXT NOT NULL, name TEXT, family TEXT, code TEXT NOT NULL, fingerprint TEXT NOT NULL, candidate TEXT NOT NULL, status TEXT NOT NULL, simulation_status TEXT NOT NULL DEFAULT 'not_started', approval_status TEXT NOT NULL DEFAULT 'not_requested', submission_status TEXT NOT NULL DEFAULT 'not_submitted', submission_timestamp TEXT, result TEXT, rejection TEXT, parent_id INTEGER, mutation_history TEXT NOT NULL DEFAULT '[]', validation TEXT NOT NULL DEFAULT '{}', UNIQUE(fingerprint))")
        # 'screened' is a legacy status from earlier CLI versions; it is still accepted
        # for old databases, but current runs only produce 'awaiting_review'.
        columns = {row[1] for row in self.db.execute("PRAGMA table_info(experiments)")}
        if "alpha_id" not in columns:
            self.db.execute("ALTER TABLE experiments ADD COLUMN alpha_id TEXT")
        if "parent_id" not in columns:
            self.db.execute("ALTER TABLE experiments ADD COLUMN parent_id INTEGER")
        if "mutation_history" not in columns:
            self.db.execute("ALTER TABLE experiments ADD COLUMN mutation_history TEXT NOT NULL DEFAULT '[]'")
        if "validation" not in columns:
            self.db.execute("ALTER TABLE experiments ADD COLUMN validation TEXT NOT NULL DEFAULT '{}'")
        if "simulation_status" not in columns:
            self.db.execute("ALTER TABLE experiments ADD COLUMN simulation_status TEXT NOT NULL DEFAULT 'not_started'")
        if "approval_status" not in columns:
            self.db.execute("ALTER TABLE experiments ADD COLUMN approval_status TEXT NOT NULL DEFAULT 'not_requested'")
        if "submission_status" not in columns:
            self.db.execute("ALTER TABLE experiments ADD COLUMN submission_status TEXT NOT NULL DEFAULT 'not_submitted'")
        if "submission_timestamp" not in columns:
            self.db.execute("ALTER TABLE experiments ADD COLUMN submission_timestamp TEXT")
        self.db.execute("UPDATE experiments SET approval_status='pending' WHERE approval_status='not_requested' AND status IN ('screened','awaiting_review')")
        self.db.execute("UPDATE experiments SET approval_status='approved' WHERE approval_status='not_requested' AND status IN ('approved','submission_pending','submission_attempted','submission_confirmed','submission_uncertain')")
        self.db.execute("UPDATE experiments SET submission_status=CASE status WHEN 'submission_pending' THEN 'attempted' WHEN 'submission_attempted' THEN 'attempted' WHEN 'submission_uncertain' THEN 'uncertain' WHEN 'submission_confirmed' THEN 'confirmed' ELSE submission_status END WHERE submission_status='not_submitted'")
        for row in list(self.db.execute("SELECT id,fingerprint FROM experiments WHERE alpha_id IS NULL")):
            self.db.execute("UPDATE experiments SET alpha_id=? WHERE id=?", (self._alpha_id(row["fingerprint"]), row["id"]))
        self.db.execute("CREATE UNIQUE INDEX IF NOT EXISTS experiments_alpha_id ON experiments(alpha_id)")
        self.db.commit()

    @staticmethod
    def _alpha_id(fingerprint: str) -> str:
        """Stable external ID for one canonical alpha formula."""
        return hashlib.sha256(("trexsim-alpha-v1:" + fingerprint).encode("utf-8")).hexdigest()

    def add(self, candidate, fingerprint: str, status="generated", rejection="", validation=None) -> int:
        approval_status = "pending" if status in {"screened", "awaiting_review"} else "not_requested"
        alpha_id = self._alpha_id(fingerprint)
        cur = self.db.execute("INSERT OR IGNORE INTO experiments(alpha_id,created,name,family,code,fingerprint,candidate,status,approval_status,rejection,parent_id,mutation_history,validation) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)",
                              (alpha_id, datetime.now(timezone.utc).isoformat(), candidate.name, candidate.family, candidate.code, fingerprint,
                               candidate.model_dump_json(), status, approval_status, rejection, candidate.parent_candidate_id,
                               json.dumps(candidate.mutation_history), json.dumps(validation or {})))
        self.db.commit()
        if not cur.rowcount:
            raise ValueError("duplicate candidate")
        return cur.lastrowid

    def update(self, ident: int, status: str, result=None, rejection=None, *, validation=None,
               simulation_status=None, approval_status=None, submission_status=None,
               clear_rejection=False):
        """Persist a transition. rejection=None or "" preserves the previous reason;
        pass clear_rejection=True to erase it (e.g. after a successful re-run)."""
        if simulation_status is None and isinstance(result, dict):
            simulation_status = result.get("simulation_status")
        if approval_status is None and status in {"screened", "awaiting_review"}:
            approval_status = "pending"
        if approval_status is None and status in {"invalid", "failed", "rejected"}:
            approval_status = "not_requested"
        if not clear_rejection:
            rejection = rejection or None
        timestamp = datetime.now(timezone.utc).isoformat() if submission_status is not None else None
        self.db.execute("UPDATE experiments SET status=?,result=COALESCE(?,result),rejection=COALESCE(?,rejection),validation=COALESCE(?,validation),simulation_status=COALESCE(?,simulation_status),approval_status=COALESCE(?,approval_status),submission_status=COALESCE(?,submission_status),submission_timestamp=COALESCE(?,submission_timestamp) WHERE id=?",
                        (status, json.dumps(result) if result is not None else None, rejection,
                         json.dumps(validation) if validation is not None else None, simulation_status, approval_status,
                         submission_status, timestamp, ident))
        self.db.commit()

    def claim_submission(self, ident: int) -> bool:
        cur = self.db.execute("UPDATE experiments SET status='submission_pending' WHERE id=? AND status='approved'", (ident,))
        self.db.commit()
        return cur.rowcount == 1

    def approve_submission(self, ident: int) -> bool:
        cur = self.db.execute("UPDATE experiments SET status='approved',approval_status='approved' WHERE id=? AND status IN ('screened','awaiting_review','approved')", (ident,))
        self.db.commit()
        return cur.rowcount == 1

    def mark_submission_attempted(self, ident: int) -> bool:
        timestamp = datetime.now(timezone.utc).isoformat()
        cur = self.db.execute("UPDATE experiments SET status='submission_attempted',submission_status='attempted',submission_timestamp=? WHERE id=? AND status='submission_pending'", (timestamp, ident))
        self.db.commit()
        return cur.rowcount == 1

    def rows(self):
        return [dict(row) for row in self.db.execute("SELECT * FROM experiments ORDER BY id")]

    def close(self):
        self.db.close()

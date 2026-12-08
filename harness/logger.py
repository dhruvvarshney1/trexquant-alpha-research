"""Small structured logger; logs never include prompts or credentials."""
import json
import logging


def get_logger(name: str = "trexsim") -> logging.Logger:
    log = logging.getLogger(name)
    if not log.handlers:
        handler = logging.StreamHandler()
        handler.setFormatter(logging.Formatter("%(message)s"))
        log.addHandler(handler)
        log.setLevel(logging.INFO)
    return log


def event(log: logging.Logger, action: str, **fields: object) -> None:
    log.info(json.dumps({"event": action, **fields}, default=str))

"""Reads the fleet fixture. Served as-is; no derived values live here."""

import json
import logging
from pathlib import Path

log = logging.getLogger("levelfield_api")


class FleetUnavailable(Exception):
    """Fleet data is missing or invalid. Cause is logged, never returned."""


def load_fleet(path: Path) -> dict:
    try:
        with open(path, encoding="utf-8") as fh:
            data = json.load(fh)
    except (OSError, ValueError) as exc:
        log.error("fleet data unavailable (%s): %r", path, exc)
        raise FleetUnavailable() from exc
    if not isinstance(data, dict) or not isinstance(data.get("transformers"), list):
        log.error("fleet data invalid shape (%s)", path)
        raise FleetUnavailable()
    return data

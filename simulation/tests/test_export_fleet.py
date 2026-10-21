import os
import sys
from pathlib import Path

os.environ.pop('HRS_SCALE', None)
os.environ.pop('AUTO_FRAC', None)

import pytest

SIM_DIR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(SIM_DIR))

import levelfield_sim  # noqa: E402
import export_fleet  # noqa: E402


def test_build_fleet_is_deterministic():
    assert export_fleet.build_fleet(n=5) == export_fleet.build_fleet(n=5)


def test_fleet_shape():
    fleet = export_fleet.build_fleet(n=5)
    assert len(fleet['transformers']) == 5
    for t in fleet['transformers']:
        for key in ('before', 'after'):
            s = t[key]
            assert len(s['K']) == 96
            assert len(t['pumps']) == len(s['startStep']) == len(s['durationSteps'])


def test_hrs_scale_restored():
    before = levelfield_sim.HRS_SCALE
    export_fleet.build_fleet(n=3)
    assert levelfield_sim.HRS_SCALE == before


def test_hrs_scale_restored_on_error(monkeypatch):
    before = levelfield_sim.HRS_SCALE

    def boom(*a, **k):
        raise RuntimeError('boom')

    monkeypatch.setattr(levelfield_sim, 'draw_cluster', boom)
    with pytest.raises(RuntimeError):
        export_fleet.build_fleet(n=3)
    assert levelfield_sim.HRS_SCALE == before


def test_after_peak_lower_on_average():
    fleet = export_fleet.build_fleet(n=40)
    ts = fleet['transformers']
    b = sum(max(t['before']['K']) for t in ts) / len(ts)
    a = sum(max(t['after']['K']) for t in ts) / len(ts)
    assert a < b

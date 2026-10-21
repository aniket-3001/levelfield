import json
import os
import sys
from pathlib import Path

os.environ.pop('HRS_SCALE', None)
os.environ.pop('AUTO_FRAC', None)

import pytest

SIM_DIR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(SIM_DIR))

import levelfield_sim  # noqa: E402

POLICIES = ['baseline', 'c0.3', 'c0.6', 'c0.9', 'c1.0']


@pytest.fixture(scope='module')
def records():
    recs, _ = levelfield_sim.main(n_clusters=20, seed=7)
    return recs


def test_first_20_clusters_match_published(records):
    published = json.loads((SIM_DIR / 'results_base.json').read_text())['records'][:20]
    assert len(records) == 20
    for new, old in zip(records, published):
        for policy in POLICIES:
            for key, val in old[policy].items():
                assert new[policy][key] == pytest.approx(val, rel=1e-9), (policy, key)


def test_k_win_present_and_consistent(records):
    for rec in records:
        for policy in POLICIES:
            k_win = rec[policy]['K_win']
            assert len(k_win) == 96
            assert max(k_win) == pytest.approx(rec[policy]['peakK'], abs=1e-4)

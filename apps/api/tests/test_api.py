from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from levelfield_api.main import create_app

UNAVAILABLE = {"detail": "fleet data unavailable"}


@pytest.fixture()
def client():
    return TestClient(create_app())


def test_healthz(client):
    r = client.get("/healthz")
    assert r.status_code == 200
    assert r.json() == {"status": "ok"}


def test_fleet_has_forty_transformers(client):
    r = client.get("/v1/fleet")
    assert r.status_code == 200
    assert len(r.json()["transformers"]) == 40


def test_transformer_by_id(client):
    r = client.get("/v1/transformers/DT-1000")
    assert r.status_code == 200
    assert r.json()["id"] == "DT-1000"


def test_unknown_transformer_404(client):
    r = client.get("/v1/transformers/NOPE")
    assert r.status_code == 404
    assert r.json() == {"detail": "transformer not found"}


def _assert_unavailable(client, path_text):
    for route in ("/v1/fleet", "/v1/transformers/DT-1000"):
        r = client.get(route)
        assert r.status_code == 503
        assert r.json() == UNAVAILABLE
        assert path_text not in r.text
        assert "Traceback" not in r.text
    assert client.get("/healthz").status_code == 200


def test_missing_file_503(tmp_path):
    missing = tmp_path / "secret_dir" / "nope.json"
    _assert_unavailable(TestClient(create_app(missing)), "secret_dir")


def test_invalid_json_503(tmp_path):
    bad = tmp_path / "secret_dir_bad.json"
    bad.write_text("{not json")
    _assert_unavailable(TestClient(create_app(bad)), "secret_dir_bad")


def test_file_removed_after_start_gives_503(tmp_path):
    f = tmp_path / "fleet.json"
    f.write_text('{"transformers": []}')
    c = TestClient(create_app(f))
    assert c.get("/v1/fleet").status_code == 200
    f.unlink()
    assert c.get("/v1/fleet").status_code == 503


def test_wrong_shape_503(tmp_path):
    f = tmp_path / "fleet.json"
    f.write_text("[1, 2]")
    assert TestClient(create_app(f)).get("/v1/fleet").status_code == 503

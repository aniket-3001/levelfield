from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.responses import JSONResponse

from .store import FleetUnavailable, load_fleet

DEFAULT_FLEET_PATH = Path(__file__).resolve().parents[3] / "data" / "fleet_seed.json"


def create_app(fleet_path: Path | None = None) -> FastAPI:
    path = Path(fleet_path) if fleet_path is not None else DEFAULT_FLEET_PATH
    app = FastAPI(title="LevelField API")

    @app.exception_handler(FleetUnavailable)
    async def _unavailable(_request, _exc):
        return JSONResponse(status_code=503, content={"detail": "fleet data unavailable"})

    @app.get("/healthz")
    def healthz():
        return {"status": "ok"}

    # The fixture is small; re-read per request so a missing file is 503 every time.
    @app.get("/v1/fleet")
    def fleet():
        return load_fleet(path)

    @app.get("/v1/transformers/{transformer_id}")
    def transformer(transformer_id: str):
        for t in load_fleet(path)["transformers"]:
            if isinstance(t, dict) and t.get("id") == transformer_id:
                return t
        raise HTTPException(status_code=404, detail="transformer not found")

    return app


app = create_app()

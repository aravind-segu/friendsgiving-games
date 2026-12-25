"""Databricks App entry point: serves the pre-built Friendsgiving Games site."""
import os

import uvicorn
from fastapi import FastAPI
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

STATIC = os.path.join(os.path.dirname(os.path.abspath(__file__)), "static")

app = FastAPI()
app.mount("/assets", StaticFiles(directory=os.path.join(STATIC, "assets")), name="assets")
app.mount("/images", StaticFiles(directory=os.path.join(STATIC, "images")), name="images")


@app.api_route("/{path:path}", methods=["GET", "HEAD"])
def spa(path: str):
    return FileResponse(os.path.join(STATIC, "index.html"))


if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=int(os.environ.get("DATABRICKS_APP_PORT", "8000")))

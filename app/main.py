from pathlib import Path
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from redis_fastapi import FastAPIRedis, AsyncRedisDep

from api import auth, packages

app = FastAPI()
FastAPIRedis(app).lifespan()

UPLOAD_DIR = Path.cwd() / "uploads" / "images"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

# Mount the folder to the "/images" URL path
app.mount("/images", StaticFiles(directory=UPLOAD_DIR), name="images")

app.include_router(auth.router, prefix="/auth", tags=["auth"])
app.include_router(packages.router, prefix="/packages", tags=["packages"])

@app.get("/redis-test")
async def test_redis(redis: AsyncRedisDep):
    return {"connected": await redis.ping()}
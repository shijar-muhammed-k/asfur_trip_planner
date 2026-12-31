from datetime import datetime
import asyncio
from pathlib import Path
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from redis_fastapi import FastAPIRedis, AsyncRedisDep
from contextlib import asynccontextmanager

from api import auth, packages, bookings, ai_planner
from workers.bookings_worker import expire_bookings_worker

@asynccontextmanager
async def lifespan(app: FastAPI):
    task = asyncio.create_task(expire_bookings_worker())

    yield

    task.cancel()


app = FastAPI(lifespan=lifespan)
FastAPIRedis(app).lifespan()

UPLOAD_DIR = Path.cwd() / "uploads" / "images"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

# Mount the folder to the "/images" URL path
app.mount("/images", StaticFiles(directory=UPLOAD_DIR), name="images")

app.include_router(auth.router, prefix="/auth", tags=["auth"])
app.include_router(packages.router, prefix="/packages", tags=["packages"])
app.include_router(bookings.router, prefix="/packages", tags=["bookings"])
app.include_router(ai_planner.router, prefix="/ai-planner", tags=["ai-planner"])

@app.get("/redis-test")
async def test_redis(redis: AsyncRedisDep):
    return {"connected": await redis.ping()}
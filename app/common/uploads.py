import shutil
from pathlib import Path
from fastapi import UploadFile

BASE_UPLOAD_DIR = Path.cwd() / "uploads"
IMAGES_DIR = BASE_UPLOAD_DIR / "images"
IMAGES_DIR.mkdir(parents=True, exist_ok=True)

def save_image(image: UploadFile) -> str:
    safe_filename = Path(image.filename).name
    file_path = IMAGES_DIR / safe_filename

    with file_path.open("wb") as buffer:
        shutil.copyfileobj(image.file, buffer)

    return str(file_path.relative_to(BASE_UPLOAD_DIR).as_posix())
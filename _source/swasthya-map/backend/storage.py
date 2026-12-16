from pathlib import Path

APP_NAME = "swasthya-map"
BASE_DIR = Path(__file__).parent / "local_storage"
BASE_DIR.mkdir(parents=True, exist_ok=True)


def put_object(path: str, data: bytes, content_type: str) -> dict:
    target = BASE_DIR / path
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(data)
    return {"path": path, "size": len(data), "etag": str(len(data))}


def get_object(path: str) -> tuple[bytes, str]:
    target = BASE_DIR / path
    if not target.exists():
        raise FileNotFoundError(path)
    return target.read_bytes(), "application/octet-stream"

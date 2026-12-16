import os
from functools import lru_cache
import jwt
from fastapi import APIRouter, HTTPException, Request

CLERK_BACKEND_API = "https://api.clerk.com/v1"
clerk_router = APIRouter(prefix="/api")


def _publishable_key() -> str:
    return os.environ.get("CLERK_PUBLISHABLE_KEY", "")


def _secret_key() -> str:
    return os.environ.get("CLERK_SECRET_KEY", "")


def _local_dev_enabled() -> bool:
    return os.environ.get("LOCAL_DEV_AUTH", "false").lower() == "true" and not _secret_key()


@clerk_router.get("/clerk/config")
def clerk_config():
    key = _publishable_key()
    return {
        "enabled": bool(key and _secret_key()),
        "local_dev": _local_dev_enabled(),
        "publishable_key": key,
        "proxy_url": "",
    }


@lru_cache(maxsize=1)
def _jwks_client(secret_key: str) -> jwt.PyJWKClient:
    return jwt.PyJWKClient(
        f"{CLERK_BACKEND_API}/jwks",
        headers={"Authorization": f"Bearer {secret_key}", "User-Agent": "swasthya-map"},
        lifespan=3600,
        timeout=10,
    )


def require_user(request: Request) -> dict:
    if _local_dev_enabled():
        return {"user_id": "local-patient-001", "session_id": "local-session", "claims": {"email": "patient@localhost"}}
    if not _secret_key():
        raise HTTPException(status_code=503, detail="Auth is not configured")
    auth = request.headers.get("authorization", "")
    token = auth[7:] if auth.lower().startswith("bearer ") else request.cookies.get("__session", "")
    if not token:
        raise HTTPException(status_code=401, detail="Not signed in")
    try:
        key = _jwks_client(_secret_key()).get_signing_key_from_jwt(token).key
        claims = jwt.decode(token, key=key, algorithms=["RS256"], leeway=5)
        return {"user_id": claims["sub"], "session_id": claims.get("sid"), "claims": claims}
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Invalid or expired session")

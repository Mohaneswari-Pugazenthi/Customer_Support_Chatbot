from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.routes.chat import router as chat_router

# NEW routers — additive only, chat_router above is untouched.
from backend.routes.auth_routes import router as auth_router
from backend.routes.admin_routes import router as admin_router
from backend.routes.ticket_routes import router as ticket_router
from backend.routes.feedback_routes import router as feedback_router
from backend.routes.kb_routes import router as kb_router
from backend.database import connect_to_mongo, close_mongo_connection

app = FastAPI(
    title="NovaMart AI Customer Support",
    version="2.0.0"
)

# NEW — allow the Vite dev server / deployed frontend to call the API.
# Vite auto-increments to 5174, 5175, etc. if 5173 is already taken by
# another process, so a single hardcoded origin breaks the moment that
# happens. Listing the common dev ports (plus reading an optional env
# override for production) avoids that fragility.
import os
from fastapi import Request
from fastapi.responses import JSONResponse

_extra_origin = os.getenv("FRONTEND_ORIGIN")  # e.g. your deployed frontend URL
_dev_origins = (
    [f"http://localhost:{p}" for p in range(5173, 5180)]
    + [f"http://127.0.0.1:{p}" for p in range(5173, 5180)]
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=_dev_origins + ([_extra_origin] if _extra_origin else []),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    import traceback
    traceback.print_exc()
    return JSONResponse(
        status_code=500,
        content={"detail": str(exc)},
    )


@app.on_event("startup")
async def on_startup():
    await connect_to_mongo()


@app.on_event("shutdown")
async def on_shutdown():
    await close_mongo_connection()


app.include_router(chat_router)
app.include_router(auth_router)
app.include_router(admin_router)
app.include_router(ticket_router)
app.include_router(feedback_router)
app.include_router(kb_router)

@app.get("/")
def root():
    return {
        "message": "NovaMart AI Customer Support API is running."
    }
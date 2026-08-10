from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes.auth import router as auth_router
from app.api.routes.documents import router as document_router
from app.database.database import Base, engine

from app.models.user import User
from app.models.document import Document


# Create database tables
Base.metadata.create_all(bind=engine)


app = FastAPI(
    title="LexInsight AI",
    version="0.1.0"
)


# --------------------------------------------------
# CORS
# --------------------------------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --------------------------------------------------
# Home
# --------------------------------------------------

@app.get("/")
def home():
    return {
        "message": "LexInsight AI Backend Running"
    }


# --------------------------------------------------
# Authentication routes
# --------------------------------------------------

app.include_router(
    auth_router,
    prefix="/auth",
    tags=["Authentication"]
)


# --------------------------------------------------
# Document routes
# --------------------------------------------------

app.include_router(
    document_router,
    prefix="/documents",
    tags=["Documents"]
)
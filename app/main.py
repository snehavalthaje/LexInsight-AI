from fastapi import FastAPI

from app.core.security import hash_password

app = FastAPI()


@app.get("/")
def home():
    return {
        "hashed": hash_password("Sneha123")
    }
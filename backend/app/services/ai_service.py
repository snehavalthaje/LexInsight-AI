import os

from fastapi import HTTPException
from google import genai
from google.genai.errors import ClientError
from dotenv import load_dotenv


# Load variables from .env
load_dotenv()


def get_gemini_client():
    api_key = os.getenv("GEMINI_API_KEY")

    if not api_key:
        raise HTTPException(
            status_code=500,
            detail="GEMINI_API_KEY missing from .env"
        )

    return genai.Client(api_key=api_key)


def summarize_document_text(text: str) -> str:
    if not text.strip():
        return "No text provided."

    client = get_gemini_client()

    prompt = f"""
Summarize the following document in concise bullet points.

Focus on:
- Main topics
- Important points
- Key instructions or information
- Important commands, dates, names, or concepts

Document:
{text}
"""

    try:
        response = client.models.generate_content(
            model="gemini-3.5-flash",
            contents=prompt,
        )

        return response.text

    except ClientError as e:
        raise HTTPException(
            status_code=e.code if hasattr(e, "code") else 500,
            detail=f"Gemini Client Error: {e}"
        )

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )


def ask_document_question(text: str, question: str) -> str:
    if not text.strip():
        return "No document text found."

    client = get_gemini_client()

    prompt = f"""
Answer the user's question using the document below.

Document:
{text}

Question:
{question}

Give a clear and concise answer based on the document.
"""

    try:
        response = client.models.generate_content(
            model="gemini-3.5-flash",
            contents=prompt,
        )

        return response.text

    except ClientError as e:
        raise HTTPException(
            status_code=e.code if hasattr(e, "code") else 500,
            detail=f"Gemini Client Error: {e}"
        )

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )
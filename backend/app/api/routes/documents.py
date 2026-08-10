import os
import uuid
from PyPDF2 import PdfReader
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, status
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.models.user import User
from app.models.document import Document
from app.schemas.document import DocumentResponse
from app.api.routes.auth import get_current_user

router = APIRouter()

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)


def extract_text_from_pdf(file_path: str) -> str:
    """Utility to extract plain text from an uploaded PDF file."""
    text = ""
    try:
        reader = PdfReader(file_path)
        for page in reader.pages:
            page_text = page.extract_text()
            if page_text:
                text += page_text + "\n"
    except Exception as e:
        print(f"Error extracting PDF text: {e}")
    return text.strip()


@router.post("/upload", response_model=DocumentResponse)
def upload_document(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Validate file format
    allowed_extensions = [".pdf", ".txt"]
    file_ext = os.path.splitext(file.filename)[1].lower()
    
    if file_ext not in allowed_extensions:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid file type. Only PDF and TXT files are allowed."
        )

    # Unique file path generation to prevent overwriting
    unique_filename = f"{uuid.uuid4()}_{file.filename}"
    file_path = os.path.join(UPLOAD_DIR, unique_filename)

    # Save file locally
    with open(file_path, "wb") as buffer:
        buffer.write(file.file.read())

    # Extract text if PDF or TXT
    extracted_text = ""
    if file_ext == ".pdf":
        extracted_text = extract_text_from_pdf(file_path)
    elif file_ext == ".txt":
        with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
            extracted_text = f.read()

    # Save document record into PostgreSQL
    new_doc = Document(
        filename=file.filename,
        file_path=file_path,
        extracted_text=extracted_text,
        user_id=current_user.id
    )
    db.add(new_doc)
    db.commit()
    db.refresh(new_doc)

    return new_doc


@router.get("/my-documents", response_model=list[DocumentResponse])
def get_user_documents(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Retrieve all legal documents uploaded by the current logged-in user."""
    return db.query(Document).filter(Document.user_id == current_user.id).all()

from app.services.ai_service import summarize_document_text

@router.post("/{document_id}/summarize")
def summarize_document(
    document_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    doc = db.query(Document).filter(
        Document.id == document_id, 
        Document.user_id == current_user.id
    ).first()

    if not doc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, 
            detail="Document not found."
        )

    if not doc.extracted_text:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, 
            detail="No text extracted from this document."
        )

    summary = summarize_document_text(doc.extracted_text)
    return {"document_id": doc.id, "filename": doc.filename, "summary": summary}

from pydantic import BaseModel
from app.services.ai_service import ask_document_question

class QuestionRequest(BaseModel):
    question: str

from pydantic import BaseModel
from app.services.ai_service import ask_document_question


class QuestionRequest(BaseModel):
    question: str


@router.post("/{document_id}/ask")
def ask_question(
    document_id: int,
    request: QuestionRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    doc = db.query(Document).filter(
        Document.id == document_id,
        Document.user_id == current_user.id
    ).first()

    if not doc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found."
        )

    if not doc.extracted_text:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No text extracted from this document."
        )

    answer = ask_document_question(
        doc.extracted_text,
        request.question
    )

    return {
        "document_id": doc.id,
        "question": request.question,
        "answer": answer
    }
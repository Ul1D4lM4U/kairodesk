from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import desc
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import KnowledgeArticle
from ..schemas import KnowledgeCreate, KnowledgeOut
from ..services.security import verify_admin_key

router = APIRouter(prefix="/api/knowledge", tags=["Knowledge Base (Mini-RAG)"])


@router.get("", response_model=List[KnowledgeOut])
def list_knowledge(db: Session = Depends(get_db)):
    return (
        db.query(KnowledgeArticle)
        .order_by(desc(KnowledgeArticle.updated_at))
        .all()
    )


@router.post(
    "",
    response_model=KnowledgeOut,
    status_code=201,
    dependencies=[Depends(verify_admin_key)],
)
def create_knowledge(payload: KnowledgeCreate, db: Session = Depends(get_db)):
    article = KnowledgeArticle(
        title=payload.title.strip(),
        category=payload.category.strip(),
        keywords=payload.keywords.strip(),
        content=payload.content.strip(),
    )
    db.add(article)
    db.commit()
    db.refresh(article)
    return article


@router.delete(
    "/{article_id}",
    status_code=204,
    dependencies=[Depends(verify_admin_key)],
)
def delete_knowledge(article_id: int, db: Session = Depends(get_db)):
    article = db.query(KnowledgeArticle).filter(KnowledgeArticle.id == article_id).first()
    if not article:
        raise HTTPException(status_code=404, detail="Política no encontrada")
    db.delete(article)
    db.commit()
    return None

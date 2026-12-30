import re
import unicodedata
from typing import List, Tuple
from sqlalchemy.orm import Session

from ..models import KnowledgeArticle


def _normalize(text: str) -> str:
    nfkd = unicodedata.normalize("NFKD", text.lower())
    without_accents = "".join(c for c in nfkd if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9\s]", " ", without_accents)


def _tokenize(text: str) -> set:
    stopwords = {
        "el", "la", "los", "las", "un", "una", "de", "del", "en", "y", "o",
        "a", "para", "por", "con", "que", "mi", "me", "se", "su", "al", "lo",
        "es", "no", "si", "ya", "muy", "mas", "pero", "como", "esta", "este",
        "hace", "hola", "buenas", "dias", "tardes", "gracias",
    }
    return {t for t in _normalize(text).split() if len(t) > 2 and t not in stopwords}


def retrieve_relevant_policies(
    db: Session, subject: str, message: str, top_k: int = 2
) -> List[KnowledgeArticle]:
    """Lightweight RAG retriever over company policies stored in the database."""
    articles = db.query(KnowledgeArticle).all()
    if not articles:
        return []

    query_text = f"{subject} {message}"
    query_tokens = _tokenize(query_text)
    query_norm = _normalize(query_text)

    scored: List[Tuple[float, KnowledgeArticle]] = []
    for article in articles:
        score = 0.0
        keywords = [k.strip() for k in article.keywords.split(",") if k.strip()]
        for kw in keywords:
            kw_norm = _normalize(kw)
            if kw_norm and kw_norm in query_norm:
                score += 4.0

        title_tokens = _tokenize(article.title)
        cat_tokens = _tokenize(article.category)
        content_tokens = _tokenize(article.content)

        score += 2.5 * len(query_tokens & title_tokens)
        score += 2.0 * len(query_tokens & cat_tokens)
        score += 0.6 * len(query_tokens & content_tokens)

        if score > 0:
            scored.append((score, article))

    scored.sort(key=lambda pair: pair[0], reverse=True)
    return [article for _, article in scored[:top_k]]

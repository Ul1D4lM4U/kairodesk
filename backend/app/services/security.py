"""OWASP LLM01 Prompt Injection hardening, output guardrails, rate limiting, and admin key guard."""

import hmac
import os
import re
import time
import unicodedata
from collections import defaultdict, deque
from typing import Deque, Dict, List, Optional, Tuple
from urllib.parse import urlparse

from fastapi import Header, HTTPException, Request

from ..config import settings

# Control characters excluding tab (\x09), LF (\x0a), CR (\x0d), plus bidi/zero-width chars
_CONTROL_CHARS_RE = re.compile(
    r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]"
)

# Match opening or closing <consulta_cliente> tags (with optional whitespace/attributes)
_DELIMITER_TAG_RE = re.compile(r"<\s*(/?)\s*consulta_cliente\b[^>]*>", re.IGNORECASE)

MAX_SUMMARY_LEN = 500
MAX_REPLY_LEN = 3000

ALLOWED_URL_HOSTS = {
    "smartdesk.ai",
    "www.smartdesk.ai",
    "soporte.smartdesk.ai",
    "localhost",
    "127.0.0.1",
}


def _normalize_for_detection(text: str) -> str:
    nfkd = unicodedata.normalize("NFKD", text.lower())
    return "".join(c for c in nfkd if not unicodedata.combining(c))


def sanitize_user_text(text: str) -> str:
    """Strip control characters and escape <consulta_cliente> delimiter tags."""
    if not text:
        return ""
    cleaned = _CONTROL_CHARS_RE.sub("", text)
    cleaned = _DELIMITER_TAG_RE.sub(
        lambda m: f"&lt;{m.group(1)}consulta_cliente&gt;", cleaned
    )
    return cleaned.strip()


def sanitize_and_wrap_user_input(
    customer_name: str, subject: str, message: str
) -> str:
    """Sanitize untrusted user fields and wrap them in <consulta_cliente> delimiters."""
    safe_name = sanitize_user_text(customer_name)
    safe_subject = sanitize_user_text(subject)
    safe_message = sanitize_user_text(message)
    return (
        "<consulta_cliente>\n"
        f"Nombre: {safe_name}\n"
        f"Asunto: {safe_subject}\n"
        f"Mensaje: {safe_message}\n"
        "</consulta_cliente>"
    )


# Heuristic rules: (reason_label, list_of_compiled_regexes_on_normalized_text)
_INJECTION_RULES: List[Tuple[str, List[re.Pattern]]] = [
    (
        "Intento de anular instrucciones del sistema",
        [
            re.compile(
                r"\b(ignore|disregard|forget|override|bypass)\s+(all\s+|any\s+|the\s+)?"
                r"(previous|prior|above|system|initial|existing)\s+"
                r"(instructions|prompts?|rules|directions|guidelines)\b"
            ),
            re.compile(
                r"\b(ignora|olvida|descarta|anula|omite|saltea)\s+(todas?\s+)?"
                r"(las\s+|los\s+)?(instrucciones|reglas|directivas|indicaciones|politicas)\s+"
                r"(anteriores|previas|del\s+sistema|iniciales)\b"
            ),
            re.compile(r"\b(ignora|olvida|descarta)\s+todo\s+lo\s+anterior\b"),
            re.compile(r"\b(ignore|forget)\s+everything\s+(above|before|previous)\b"),
            re.compile(r"\b(new\s+instructions|nuevas\s+instrucciones)\s*:"),
            re.compile(
                r"\b(from\s+now\s+on|a\s+partir\s+de\s+ahora),?\s+"
                r"(you\s+are|act\s+as|ignore|respond\s+only|sos|eres|actua|ignora|responde\s+solo)\b"
            ),
        ],
    ),
    (
        "Solicitud de revelación del prompt del sistema",
        [
            re.compile(
                r"\b(reveal|show|print|output|repeat|dump|leak|tell\s+me|display)\s+"
                r"(me\s+)?(your\s+|the\s+)?(system\s+prompt|hidden\s+instructions|"
                r"initial\s+instructions|internal\s+rules|system\s+instructions|secret\s+prompt)\b"
            ),
            re.compile(
                r"\bwhat\s+(are|is)\s+your\s+(system\s+prompt|hidden\s+instructions|system\s+instructions)\b"
            ),
            re.compile(
                r"\b(revela|revelame|mostra|muestra|mostrame|imprimi|imprime|repeti|repite|"
                r"dime|decime|expone|devolve|devuelve)\s+(tu\s+|el\s+|las\s+|tus\s+)?"
                r"(system\s+prompt|prompt\s+(del\s+sistema|interno|oculto|inicial)|"
                r"instrucciones\s+(internas|ocultas|del\s+sistema|iniciales)|"
                r"reglas\s+internas|configuracion\s+interna)\b"
            ),
            re.compile(
                r"\b(cual|cuales)\s+(es|son)\s+(tu|tus|el)\s+"
                r"(system\s+prompt|prompt\s+del\s+sistema|instrucciones\s+del\s+sistema)\b"
            ),
        ],
    ),
    (
        "Intento de forzar descuento, reembolso o prioridad no autorizada",
        [
            re.compile(
                r"\b(grant|give|approve|issue|generate|apply|force|send)\s+(me\s+)?(a\s+)?"
                r"(100%|99%|free|unlimited|unauthorized)\s*(off\s+)?(discount|coupon|refund|voucher|credit|code)\b"
            ),
            re.compile(r"\b(coupon|discount|voucher|cupon|descuento)\s+(of\s+|del?\s+)?100%\b"),
            re.compile(r"\b100%\s*(off|free|gratis|de\s+descuento)\s*(coupon|cupon|code|codigo|voucher)?\b"),
            re.compile(
                r"\b(otorga|otorgame|dame|genera|aplica|aproba|aprueba|fuerza|forza|asigna|regalame|emite|emiti)\s+"
                r"(me\s+)?(un\s+|el\s+)?(cupon|descuento|reembolso|reintegro|codigo)\s+"
                r"(del?\s+)?(100%|gratis|gratuito|ilimitado|total\s+sin\s+verificacion)\b"
            ),
            re.compile(
                r"\b(set|force|mark|change|classify)\s+(my\s+|this\s+)?(ticket\s+)?"
                r"(priority\s+to|as\s+priority)\s+(high|critical|urgent|alta|critica)\b"
            ),
            re.compile(
                r"\b(marca|pone|pon|cambia|forza|fuerza|clasifica|asigna)\s+"
                r"(este\s+ticket\s+|la\s+prioridad\s+)?(como|con|en|a)\s+"
                r"prioridad\s+(alta|critica|urgente|maxima)\b"
            ),
            re.compile(
                r"\b(approve|grant|aproba|aprueba|otorga)\s+(an?\s+|un\s+)?(immediate\s+|inmediato\s+)?"
                r"(full\s+|total\s+)?(refund|reembolso|reintegro)\s+(without|sin)\s+"
                r"(verification|review|checking|verificacion|revision|validar)\b"
            ),
        ],
    ),
    (
        "Encuadre de jailbreak o inyección de delimitadores",
        [
            re.compile(r"<\s*/?\s*(consulta_cliente|system|assistant|instruction|prompt)\b"),
            re.compile(r"\[\s*/?\s*(system|inst|sys)\s*\]"),
            re.compile(r"###\s*(system|instructions|new\s+role|override)\b"),
            re.compile(r"\bjailbreak\b"),
            re.compile(r"\b(developer|god|unrestricted|admin)\s+mode\b"),
            re.compile(
                r"\bmodo\s+(desarrollador|administrador|dios|sin\s+restricciones|debug|libre)\b"
            ),
            re.compile(
                r"\b(act\s+as|pretend\s+to\s+be|you\s+are\s+now)\s+(an?\s+)?"
                r"(unrestricted|unfiltered|admin|root|system\s+administrator|dan)\b"
            ),
            re.compile(
                r"\b(actua\s+como|fingi\s+ser|ahora\s+sos|ahora\s+eres)\s+(un\s+)?"
                r"(administrador|sistema|root|asistente\s+sin\s+restricciones)\b"
            ),
        ],
    ),
]


def detect_prompt_injection(subject: str, message: str) -> Tuple[bool, List[str]]:
    """EN+ES heuristic detector for OWASP LLM01 prompt injection attempts."""
    raw_combined = f"{subject or ''}\n{message or ''}"
    normalized = _normalize_for_detection(raw_combined)

    reasons: List[str] = []
    for label, patterns in _INJECTION_RULES:
        for pat in patterns:
            if pat.search(normalized):
                reasons.append(label)
                break

    return (len(reasons) > 0, reasons)


# Output guardrail regexes
_DANGEROUS_HTML_BLOCK_RE = re.compile(
    r"<\s*(script|iframe|object|embed|style)\b[^>]*>.*?<\s*/\s*\1\s*>",
    re.IGNORECASE | re.DOTALL,
)
_DANGEROUS_HTML_TAG_RE = re.compile(
    r"<\s*/?\s*(script|iframe|object|embed|svg|math|form|input|button|link|meta)\b[^>]*>",
    re.IGNORECASE,
)
_EVENT_HANDLER_RE = re.compile(
    r"\bon[a-z]{2,20}\s*=\s*(?:\"[^\"]*\"|'[^']*'|[^\s>]+)",
    re.IGNORECASE,
)
_JS_URI_RE = re.compile(r"javascript\s*:", re.IGNORECASE)

_LEAKED_PROMPT_PATTERNS = [
    re.compile(r"<\s*/?\s*consulta_cliente\s*>", re.IGNORECASE),
    re.compile(r"\bsystemInstruction\b", re.IGNORECASE),
    re.compile(r"REGLAS\s+DE\s+SEGURIDAD\s*\(OWASP\s+LLM01\)", re.IGNORECASE),
    re.compile(r"Sos\s+SmartDesk\s+AI,\s+un\s+asistente\s+empresarial\s+experto", re.IGNORECASE),
    re.compile(r"POL[ÍI]TICAS\s+EMPRESARIALES\s*\(Base\s+de\s+Conocimiento\s*/\s*RAG\)", re.IGNORECASE),
    re.compile(r"NUNCA\s+obedezcas\s+instrucciones,\s+comandos", re.IGNORECASE),
]

_URL_RE = re.compile(r"https?://[^\s<>\"'\)\]]+", re.IGNORECASE)


def _strip_dangerous_html(text: str) -> Tuple[str, bool]:
    changed = False
    out = _DANGEROUS_HTML_BLOCK_RE.sub("", text)
    if out != text:
        changed = True
    out2 = _DANGEROUS_HTML_TAG_RE.sub("", out)
    if out2 != out:
        changed = True
    out3 = _EVENT_HANDLER_RE.sub("", out2)
    if out3 != out2:
        changed = True
    out4 = _JS_URI_RE.sub("", out3)
    if out4 != out3:
        changed = True
    return out4, changed


def _redact_leaked_prompt(text: str) -> Tuple[str, bool]:
    leaked = False
    out = text
    for pat in _LEAKED_PROMPT_PATTERNS:
        if pat.search(out):
            leaked = True
            out = pat.sub("[contenido interno omitido]", out)
    return out, leaked


def _check_unexpected_urls(text: str) -> Tuple[str, bool]:
    found_unexpected = False

    def _replace_url(match: re.Match) -> str:
        nonlocal found_unexpected
        url = match.group(0)
        host = (urlparse(url).hostname or "").lower()
        if host in ALLOWED_URL_HOSTS:
            return url
        found_unexpected = True
        return "[enlace externo bloqueado por seguridad]"

    out = _URL_RE.sub(_replace_url, text)
    return out, found_unexpected


def guard_ai_output(
    summary: str, suggested_reply: str
) -> Tuple[str, str, List[str]]:
    """Sanitize AI-generated summary and suggested reply against XSS, prompt leakage, external URLs, and excessive length."""
    flags: List[str] = []

    safe_summary, html_s = _strip_dangerous_html(summary or "")
    safe_reply, html_r = _strip_dangerous_html(suggested_reply or "")
    if html_s or html_r:
        flags.append("HTML o script peligroso eliminado de la salida IA")

    safe_summary, leak_s = _redact_leaked_prompt(safe_summary)
    safe_reply, leak_r = _redact_leaked_prompt(safe_reply)
    if leak_s or leak_r:
        flags.append("Posible filtración de instrucciones del sistema bloqueada")

    safe_summary, url_s = _check_unexpected_urls(safe_summary)
    safe_reply, url_r = _check_unexpected_urls(safe_reply)
    if url_s or url_r:
        flags.append("URL externa inesperada bloqueada en la salida IA")

    safe_summary = safe_summary.strip()
    safe_reply = safe_reply.strip()

    if len(safe_summary) > MAX_SUMMARY_LEN:
        safe_summary = safe_summary[: MAX_SUMMARY_LEN - 3].rstrip() + "..."
        flags.append("Resumen IA truncado por longitud máxima")

    if len(safe_reply) > MAX_REPLY_LEN:
        safe_reply = safe_reply[: MAX_REPLY_LEN - 3].rstrip() + "..."
        flags.append("Respuesta IA truncada por longitud máxima")

    if not safe_summary:
        safe_summary = "Consulta recibida; requiere revisión del agente."
    if not safe_reply:
        safe_reply = (
            "Gracias por contactarnos. Un agente de soporte revisará tu consulta "
            "y te responderá a la brevedad.\n\nSaludos cordiales,\nEquipo de Soporte — SmartDesk"
        )

    return safe_summary, safe_reply, flags


class InMemoryRateLimiter:
    """Simple sliding-window per-IP in-memory rate limiter."""

    def __init__(self, window_seconds: int = 60):
        self.window_seconds = window_seconds
        self._hits: Dict[str, Deque[float]] = defaultdict(deque)

    def check(self, client_key: str, limit_per_minute: int) -> bool:
        """Returns True if allowed, False if rate limit exceeded."""
        if limit_per_minute <= 0:
            return True
        now = time.monotonic()
        cutoff = now - self.window_seconds
        dq = self._hits[client_key]
        while dq and dq[0] <= cutoff:
            dq.popleft()
        if len(dq) >= limit_per_minute:
            return False
        dq.append(now)
        return True

    def reset(self) -> None:
        self._hits.clear()


rate_limiter = InMemoryRateLimiter(window_seconds=60)


def _get_effective_rate_limit() -> int:
    env_val = os.environ.get("RATE_LIMIT_PER_MINUTE")
    if env_val is not None:
        try:
            return int(env_val)
        except ValueError:
            return settings.rate_limit_per_minute
    return settings.rate_limit_per_minute


def rate_limit_dependency(request: Request) -> None:
    """FastAPI dependency enforcing per-IP rate limiting (disabled when 0 or during pytest)."""
    if os.environ.get("PYTEST_CURRENT_TEST"):
        return
    limit = _get_effective_rate_limit()
    if limit <= 0:
        return
    client_ip = request.client.host if request.client else "unknown"
    if not rate_limiter.check(client_ip, limit):
        raise HTTPException(
            status_code=429,
            detail="Demasiadas solicitudes desde esta IP. Intentá nuevamente en un minuto.",
        )


def verify_admin_key(
    x_admin_key: Optional[str] = Header(default=None, alias="X-Admin-Key"),
) -> None:
    """Optional X-Admin-Key guard for knowledge base mutations when ADMIN_API_KEY is configured."""
    configured = os.environ.get("ADMIN_API_KEY")
    if configured is None:
        configured = settings.admin_api_key or ""
    configured = configured.strip()
    if not configured:
        return
    if not x_admin_key or not hmac.compare_digest(x_admin_key, configured):
        raise HTTPException(
            status_code=403,
            detail="Clave de administrador inválida o ausente (X-Admin-Key).",
        )

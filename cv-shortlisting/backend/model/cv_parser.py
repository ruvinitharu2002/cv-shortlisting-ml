"""
CV Parser — Extracts structured features from PDF/DOCX CVs
Uses keyword matching aligned with the hospitality domain.
"""

import re
import io
import os

# PDF extraction
try:
    import pdfplumber
    PDF_SUPPORT = True
except ImportError:
    PDF_SUPPORT = False

# DOCX extraction
try:
    from docx import Document
    DOCX_SUPPORT = True
except ImportError:
    DOCX_SUPPORT = False


# ── Keyword dictionaries ─────────────────────────────────────────────────────

SKILL_KEYWORDS = {
    "communication":      ["communication", "communicate", "presentation", "public speaking", "verbal"],
    "computer_skills":    ["microsoft office", "excel", "word", "computer", "ms office", "typing", "software"],
    "customer_service":   ["customer service", "guest relations", "client", "guest satisfaction", "front-facing"],
    "multitasking":       ["multitasking", "multi-task", "multiple tasks", "prioritize", "juggling"],
    "foreign_language":   ["english", "french", "german", "mandarin", "arabic", "language", "bilingual", "multilingual"],
    "phone_etiquette":    ["phone", "telephone", "call handling", "reception", "switchboard"],
    "booking_software":   ["opera", "fidelio", "booking system", "pms", "reservation system", "property management"],
    "physical_stamina":   ["stamina", "physical", "standing", "active", "on feet"],
    "teamwork":           ["teamwork", "team player", "collaborate", "cooperation", "group"],
    "food_safety":        ["food safety", "food hygiene", "haccp", "food handling", "food standards"],
    "upselling":          ["upselling", "upsell", "suggestive selling", "cross-sell", "sales"],
    "attention_to_detail":["attention to detail", "detail-oriented", "precise", "accuracy", "meticulous"],
    "time_management":    ["time management", "deadline", "punctual", "organised", "scheduling"],
    "cleanliness":        ["cleanliness", "clean", "sanitation", "hygiene", "tidiness"],
    "chemical_handling":  ["chemical", "cleaning product", "hazmat", "safety data sheet", "coshh"],
    "inventory_management":["inventory", "stock control", "stock management", "supplies", "ordering"],
    "food_preparation":   ["food prep", "food preparation", "cooking", "mise en place", "kitchen prep"],
    "hygiene":            ["hygiene", "personal hygiene", "sanitation", "clean", "handwashing"],
    "knife_skills":       ["knife", "knife skills", "chopping", "slicing", "julienne"],
    "kitchen_equipment":  ["oven", "grill", "fryer", "commercial kitchen", "kitchen equipment", "appliances"],
}

CERT_KEYWORDS = {
    "hospitality_cert":    ["hospitality certificate", "hotel management", "tourism cert", "nvq hospitality"],
    "english_proficiency": ["ielts", "toefl", "cambridge english", "english proficiency", "esl cert"],
    "it_cert":             ["microsoft certified", "it certificate", "comptia", "ecdl", "icdl"],
    "food_safety_cert":    ["food safety certificate", "food hygiene certificate", "level 2 food", "servsafe", "haccp cert"],
    "culinary_cert":       ["culinary certificate", "chef certificate", "city & guilds culinary", "nvq catering"],
    "housekeeping_cert":   ["housekeeping certificate", "room attendant cert", "laundry cert"],
    "health_safety_cert":  ["health and safety certificate", "first aid", "h&s cert", "iosh", "nebosh"],
}

EXPERIENCE_PATTERNS = [
    r"(\d+)\s*(?:\+\s*)?years?\s+(?:of\s+)?experience",
    r"(\d+)\s*(?:\+\s*)?yrs?\s+(?:of\s+)?experience",
    r"experience\s+(?:of\s+)?(\d+)\s*(?:\+\s*)?years?",
]

EDUCATION_KEYWORDS = {
    4: ["bachelor", "bsc", "ba ", "degree", "honours", "university", "undergraduate", "graduate"],
    3: ["diploma", "higher national", "hnc", "hnd", "foundation degree", "associate"],
    2: ["a level", "a/l", "advanced level", "sixth form", "higher secondary"],
    1: ["o level", "o/l", "gcse", "ordinary level", "secondary school", "high school"],
}

JOB_ROLE_KEYWORDS = {
    "Front Desk Receptionist": ["receptionist", "front desk", "front office", "guest services", "check-in", "check in"],
    "Food & Beverage Server":  ["server", "waiter", "waitress", "food service", "f&b", "restaurant", "banquet"],
    "Housekeeping Attendant":  ["housekeeping", "housekeeper", "room attendant", "laundry", "cleaner", "chambermaid"],
    "Kitchen Assistant":       ["kitchen assistant", "commis chef", "kitchen hand", "food prep", "kitchen porter", "chef"],
}


def extract_text_from_pdf(file_bytes: bytes) -> str:
    if not PDF_SUPPORT:
        return ""
    try:
        with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
            return "\n".join(page.extract_text() or "" for page in pdf.pages)
    except Exception:
        return ""


def extract_text_from_docx(file_bytes: bytes) -> str:
    if not DOCX_SUPPORT:
        return ""
    try:
        doc = Document(io.BytesIO(file_bytes))
        return "\n".join(p.text for p in doc.paragraphs)
    except Exception:
        return ""


def extract_text(file_bytes: bytes, filename: str) -> str:
    ext = os.path.splitext(filename)[-1].lower()
    if ext == ".pdf":
        return extract_text_from_pdf(file_bytes)
    elif ext in (".docx", ".doc"):
        return extract_text_from_docx(file_bytes)
    else:
        # Try plain text
        try:
            return file_bytes.decode("utf-8", errors="ignore")
        except Exception:
            return ""


def detect_skills(text: str) -> dict:
    text_lower = text.lower()
    return {
        f"skill_{skill}": int(any(kw in text_lower for kw in keywords))
        for skill, keywords in SKILL_KEYWORDS.items()
    }


def detect_certifications(text: str) -> dict:
    text_lower = text.lower()
    return {
        f"cert_{cert}": int(any(kw in text_lower for kw in keywords))
        for cert, keywords in CERT_KEYWORDS.items()
    }


def detect_education(text: str) -> int:
    text_lower = text.lower()
    for level in sorted(EDUCATION_KEYWORDS.keys(), reverse=True):
        if any(kw in text_lower for kw in EDUCATION_KEYWORDS[level]):
            return level
    return 0


def detect_experience(text: str) -> int:
    for pattern in EXPERIENCE_PATTERNS:
        match = re.search(pattern, text, re.IGNORECASE)
        if match:
            return min(int(match.group(1)), 10)
    # Count job positions as a proxy
    job_count = len(re.findall(r'\b(20\d{2}|19\d{2})\b', text))
    return min(max(job_count - 1, 0), 5)


def detect_job_role(text: str) -> str:
    """Detect which of the 4 roles best matches this CV."""
    text_lower = text.lower()
    scores = {}
    for role, keywords in JOB_ROLE_KEYWORDS.items():
        scores[role] = sum(1 for kw in keywords if kw in text_lower)
    best = max(scores, key=scores.get)
    return best if scores[best] > 0 else "Front Desk Receptionist"


def detect_extras(text: str) -> dict:
    text_lower = text.lower()
    has_refs     = int(any(kw in text_lower for kw in ["reference", "referee", "references available"]))
    cover_letter = int(any(kw in text_lower for kw in ["cover letter", "dear hiring", "dear sir", "to whom"]))

    # GPA / grade proxy
    gpa_match = re.search(r'gpa[:\s]+(\d+\.\d+)', text_lower)
    gpa = float(gpa_match.group(1)) if gpa_match else 3.0

    age_match = re.search(r'\b(1[89]|2\d|3[0-5])\b', text)
    age = int(age_match.group(1)) if age_match else 24

    return {
        "has_references": has_refs,
        "cover_letter":   cover_letter,
        "gpa_equivalent": min(gpa, 4.0),
        "age":            age,
    }


def parse_cv(file_bytes: bytes, filename: str, target_role: str = None) -> dict:
    """
    Main entry point. Returns a feature dict ready for model prediction.
    """
    text = extract_text(file_bytes, filename)

    if not text.strip():
        raise ValueError("Could not extract text from CV. Please upload a readable PDF or DOCX.")

    job_role = target_role or detect_job_role(text)

    features = {
        "raw_text":        text,
        "detected_role":   job_role,
        "education_level": detect_education(text),
        "experience_years": detect_experience(text),
        **detect_skills(text),
        **detect_certifications(text),
        **detect_extras(text),
    }

    return features

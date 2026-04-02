import difflib
import re
from typing import Iterable, List, Optional


MEDICINE_SYNONYMS = {
    "acetaminophen": "paracetamol",
    "tylenol": "paracetamol",
    "crocin": "paracetamol",
    "pcm": "paracetamol",
    "brufen": "ibuprofen",
    "advil": "ibuprofen",
    "combiflam": "ibuprofen",
    "azee": "azithromycin",
    "amox": "amoxicillin",
    "cetirizine": "cetirizine",
    "cetrizine": "cetirizine",
    "digene": "antacid",
    "gelusil": "antacid",
}


def normalize_term(value: str) -> str:
    return re.sub(r"\s+", " ", value.strip().lower())


def apply_synonym(term: str) -> str:
    normalized = normalize_term(term)
    return MEDICINE_SYNONYMS.get(normalized, normalized)


def find_close_match(term: str, candidates: Iterable[str], cutoff: float = 0.75) -> Optional[str]:
    normalized_term = normalize_term(term)
    normalized_candidates: List[str] = [normalize_term(candidate) for candidate in candidates if candidate]
    if not normalized_candidates:
        return None
    matches = difflib.get_close_matches(normalized_term, normalized_candidates, n=1, cutoff=cutoff)
    return matches[0] if matches else None

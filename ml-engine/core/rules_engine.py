# Hardcoded high-risk domains or known patterns
SUSPICIOUS_DOMAINS = ['@free', '@loot', '@cashback', '@offer']

def check_heuristic_rules(upi_id: str, amount: float) -> dict:
    """
    Checks deterministic rules before invoking the ML model.
    Returns a dict if a rule is triggered, otherwise None.
    """
    domain = upi_id[upi_id.find('@'):] if '@' in upi_id else ""
    
    # Rule 1: Known suspicious domain keywords
        words = ''.join(c if c.isalpha() else ' ' for c in upi_id.lower()).split()
    if any(s in domain.lower() or s[1:] in words for s in SUSPICIOUS_DOMAINS):
        return {
            "risk": "HIGH",
            "confidence": 99.0,
            "message": "Blocked by Heuristic Rules: High-risk domain detected.",
            "source": "Rules Engine"
        }
        
    # Rule 2: Extremely high amount to a newly formatted VPA (simple mock rule)
    if amount > 50000 and len(upi_id) > 25:
        return {
            "risk": "HIGH",
            "confidence": 95.0,
            "message": "Blocked by Heuristic Rules: Unusual VPA length combined with high amount.",
            "source": "Rules Engine"
        }
        
    return None
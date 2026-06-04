"""
Prediction & Explanation Module
Loads trained Random Forest + SHAP explainer and returns:
  - shortlisting score (probability)
  - decision (Shortlisted / Not Shortlisted)
  - top SHAP feature contributions (explainability)
"""

import pickle
import json
import os
import numpy as np
import pandas as pd

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# ── Load artifacts once at module level ──────────────────────────────────────
def _load(name):
    path = os.path.join(BASE_DIR, name)
    with open(path, "rb") as f:
        return pickle.load(f)

def _load_json(name):
    path = os.path.join(BASE_DIR, name)
    with open(path) as f:
        return json.load(f)

try:
    MODEL        = _load("rf_model.pkl")
    EXPLAINER    = _load("shap_explainer.pkl")
    LABEL_ENC    = _load("label_encoder.pkl")
    FEATURE_COLS = _load_json("feature_cols.json")
    METRICS      = _load_json("metrics.json")
    _MODEL_READY = True
except FileNotFoundError:
    _MODEL_READY = False

# ── Human-readable feature labels ────────────────────────────────────────────
FEATURE_LABELS = {
    "education_level":        "Education Level",
    "experience_years":       "Years of Experience",
    "job_role_encoded":       "Job Role Match",
    "has_references":         "Has References",
    "cover_letter":           "Cover Letter Included",
    "gpa_equivalent":         "Academic Performance",
    "age":                    "Age",
    "skill_communication":    "Communication Skills",
    "skill_computer_skills":  "Computer Skills",
    "skill_customer_service": "Customer Service",
    "skill_multitasking":     "Multitasking",
    "skill_foreign_language": "Foreign Language",
    "skill_phone_etiquette":  "Phone Etiquette",
    "skill_booking_software": "Booking Software Knowledge",
    "skill_physical_stamina": "Physical Stamina",
    "skill_teamwork":         "Teamwork",
    "skill_food_safety":      "Food Safety Knowledge",
    "skill_upselling":        "Upselling Skills",
    "skill_attention_to_detail": "Attention to Detail",
    "skill_time_management":  "Time Management",
    "skill_cleanliness":      "Cleanliness Standards",
    "skill_chemical_handling":"Chemical Handling",
    "skill_inventory_management": "Inventory Management",
    "skill_food_preparation": "Food Preparation",
    "skill_hygiene":          "Hygiene Standards",
    "skill_knife_skills":     "Knife Skills",
    "skill_kitchen_equipment":"Kitchen Equipment",
    "cert_hospitality_cert":  "Hospitality Certificate",
    "cert_english_proficiency":"English Proficiency Cert",
    "cert_it_cert":           "IT Certificate",
    "cert_food_safety_cert":  "Food Safety Certificate",
    "cert_culinary_cert":     "Culinary Certificate",
    "cert_housekeeping_cert": "Housekeeping Certificate",
    "cert_health_safety_cert":"Health & Safety Certificate",
}

THRESHOLDS = {
    "Front Desk Receptionist": 0.50,
    "Food & Beverage Server":  0.48,
    "Housekeeping Attendant":  0.45,
    "Kitchen Assistant":       0.45,
}


def features_to_dataframe(features: dict, job_role: str) -> pd.DataFrame:
    """Convert parsed CV features dict → model-ready DataFrame."""
    row = {}
    for col in FEATURE_COLS:
        if col == "job_role_encoded":
            try:
                row[col] = int(LABEL_ENC.transform([job_role])[0])
            except Exception:
                row[col] = 0
        elif col in features:
            row[col] = features[col]
        else:
            row[col] = 0
    return pd.DataFrame([row])[FEATURE_COLS]


def explain_prediction(shap_values_row: np.ndarray, feature_names: list, top_n: int = 10) -> list:
    """Return top N SHAP contributions sorted by absolute impact."""
    contributions = []
    for feat, val in zip(feature_names, shap_values_row):
        label = FEATURE_LABELS.get(feat, feat.replace("_", " ").title())
        contributions.append({
            "feature":    feat,
            "label":      label,
            "shap_value": round(float(val), 4),
            "impact":     "positive" if val > 0 else "negative",
            "abs_impact": abs(float(val)),
        })
    contributions.sort(key=lambda x: x["abs_impact"], reverse=True)
    return contributions[:top_n]


def predict(features: dict, job_role: str) -> dict:
    """
    Main prediction function.
    Args:
        features: dict from cv_parser.parse_cv()
        job_role: one of the 4 job role strings
    Returns:
        dict with score, decision, explanation, recommendations
    """
    if not _MODEL_READY:
        return {"error": "Model not trained yet. Please run train_model.py first."}

    X = features_to_dataframe(features, job_role)

    # Score
    prob = float(MODEL.predict_proba(X)[0][1])
    threshold = THRESHOLDS.get(job_role, 0.50)
    decision = "Shortlisted" if prob >= threshold else "Not Shortlisted"

    # SHAP explanation
    shap_values = EXPLAINER.shap_values(X)
    sv = np.array(shap_values)
    if isinstance(shap_values, list):
        shap_row = np.array(shap_values[1])[0]
    elif sv.ndim == 3:
        shap_row = sv[0, :, 1]
    else:
        shap_row = sv[0]
    top_features = explain_prediction(shap_row, FEATURE_COLS, top_n=10)

    # Recommendations for improvement
    recommendations = []
    for feat in top_features:
        if feat["impact"] == "negative" and feat["abs_impact"] > 0.02:
            feat_key = feat["feature"]
            if feat_key == "education_level" and features.get("education_level", 0) < 2:
                recommendations.append("Consider completing A/L or a Diploma qualification.")
            elif feat_key == "experience_years" and features.get("experience_years", 0) < 1:
                recommendations.append("Gain at least 1 year of relevant hospitality experience.")
            elif feat_key.startswith("skill_"):
                skill_name = feat["label"]
                recommendations.append(f"Highlight or develop your {skill_name} skills.")
            elif feat_key.startswith("cert_"):
                cert_name = feat["label"]
                recommendations.append(f"Obtain a {cert_name} to strengthen your application.")
            elif feat_key == "has_references" and not features.get("has_references"):
                recommendations.append("Include at least 2 professional references.")
            elif feat_key == "cover_letter" and not features.get("cover_letter"):
                recommendations.append("Add a tailored cover letter to your CV.")

    return {
        "job_role":        job_role,
        "score":           round(prob * 100, 1),      # percentage
        "probability":     round(prob, 4),
        "threshold":       round(threshold * 100, 1),
        "decision":        decision,
        "shortlisted":     decision == "Shortlisted",
        "top_features":    top_features,
        "recommendations": recommendations[:5],
        "model_metrics":   METRICS,
        # Key CV features for display
        "cv_summary": {
            "education_level":  features.get("education_level", 0),
            "experience_years": features.get("experience_years", 0),
            "skills_detected":  sum(1 for k, v in features.items() if k.startswith("skill_") and v),
            "certs_detected":   sum(1 for k, v in features.items() if k.startswith("cert_") and v),
            "has_references":   bool(features.get("has_references", 0)),
            "cover_letter":     bool(features.get("cover_letter", 0)),
        }
    }

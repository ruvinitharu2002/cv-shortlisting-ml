"""
Flask API — CV Shortlisting System for Hospitality Industry
Endpoints:
  POST /api/predict          — Upload CV + select job role → get prediction
  POST /api/batch-predict    — Upload multiple CVs → ranked shortlist
  GET  /api/health           — API health check
  GET  /api/model-info       — Model metrics & feature importances
  GET  /api/job-roles        — Available job roles & their criteria
"""

import os
import json
from flask import Flask, request, jsonify
from flask_cors import CORS
from werkzeug.utils import secure_filename

from model.cv_parser import parse_cv
from model.predict   import predict, METRICS, FEATURE_COLS

app = Flask(__name__)
CORS(app)   # Allow React frontend to call the API

# ── Config ───────────────────────────────────────────────────────────────────
app.config["MAX_CONTENT_LENGTH"] = 10 * 1024 * 1024   # 10 MB max upload
ALLOWED_EXTENSIONS = {".pdf", ".docx", ".doc", ".txt"}

JOB_ROLES = [
    "Front Desk Receptionist",
    "Food & Beverage Server",
    "Housekeeping Attendant",
    "Kitchen Assistant",
]

JOB_ROLE_INFO = {
    "Front Desk Receptionist": {
        "description": "Manages guest check-in/out, reservations, and front office operations.",
        "key_skills": ["Communication", "Customer Service", "Computer Skills", "Multitasking"],
        "icon": "🏨",
    },
    "Food & Beverage Server": {
        "description": "Serves food and beverages in restaurants, hotels, and banquet facilities.",
        "key_skills": ["Customer Service", "Teamwork", "Food Safety", "Physical Stamina"],
        "icon": "🍽️",
    },
    "Housekeeping Attendant": {
        "description": "Maintains cleanliness and presentation of hotel rooms and public areas.",
        "key_skills": ["Attention to Detail", "Physical Stamina", "Time Management", "Cleanliness"],
        "icon": "🧹",
    },
    "Kitchen Assistant": {
        "description": "Supports kitchen operations including food preparation and maintaining hygiene.",
        "key_skills": ["Food Preparation", "Hygiene", "Teamwork", "Physical Stamina"],
        "icon": "👨‍🍳",
    },
}

EDUCATION_LABELS = {0: "No Formal", 1: "O/L", 2: "A/L", 3: "Diploma", 4: "Degree+"}


def allowed_file(filename):
    ext = os.path.splitext(filename)[-1].lower()
    return ext in ALLOWED_EXTENSIONS


# ── Routes ───────────────────────────────────────────────────────────────────

@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "message": "CV Shortlisting API is running."})


@app.route("/api/job-roles", methods=["GET"])
def get_job_roles():
    return jsonify({
        "job_roles": JOB_ROLES,
        "details":   JOB_ROLE_INFO,
    })


@app.route("/api/model-info", methods=["GET"])
def model_info():
    import pandas as pd
    imp_path = os.path.join(os.path.dirname(__file__), "model", "feature_importance.csv")
    try:
        imp_df = pd.read_csv(imp_path)
        top_features = imp_df.head(10).to_dict(orient="records")
    except Exception:
        top_features = []

    return jsonify({
        "model_type":    "Random Forest Classifier",
        "explainability":"SHAP (SHapley Additive exPlanations)",
        "metrics":       METRICS,
        "top_features":  top_features,
        "total_features": len(FEATURE_COLS),
        "job_roles":     JOB_ROLES,
    })


@app.route("/api/predict", methods=["POST"])
def predict_single():
    # Validate file
    if "cv" not in request.files:
        return jsonify({"error": "No CV file uploaded. Use field name 'cv'."}), 400

    file = request.files["cv"]
    job_role = request.form.get("job_role", "").strip()

    if not file.filename:
        return jsonify({"error": "Empty filename."}), 400

    if not allowed_file(file.filename):
        return jsonify({"error": "Invalid file type. Upload PDF, DOCX, or TXT."}), 400

    if job_role not in JOB_ROLES:
        return jsonify({"error": f"Invalid job role. Choose from: {JOB_ROLES}"}), 400

    try:
        file_bytes = file.read()
        filename   = secure_filename(file.filename)

        # Parse CV
        features = parse_cv(file_bytes, filename, target_role=job_role)

        # Predict
        result = predict(features, job_role)

        # Add education label
        result["cv_summary"]["education_label"] = EDUCATION_LABELS.get(
            result["cv_summary"]["education_level"], "Unknown"
        )
        result["filename"] = filename

        return jsonify(result)

    except ValueError as e:
        return jsonify({"error": str(e)}), 422
    except Exception as e:
        return jsonify({"error": f"Processing error: {str(e)}"}), 500


@app.route("/api/batch-predict", methods=["POST"])
def predict_batch():
    """Process multiple CVs and return ranked shortlist."""
    files    = request.files.getlist("cvs")
    job_role = request.form.get("job_role", "").strip()

    if not files:
        return jsonify({"error": "No CV files uploaded."}), 400
    if job_role not in JOB_ROLES:
        return jsonify({"error": f"Invalid job role."}), 400

    results    = []
    errors     = []

    for file in files:
        if not file.filename or not allowed_file(file.filename):
            errors.append({"filename": file.filename, "error": "Invalid file type"})
            continue
        try:
            file_bytes = file.read()
            filename   = secure_filename(file.filename)
            features   = parse_cv(file_bytes, filename, target_role=job_role)
            result     = predict(features, job_role)
            result["filename"] = filename
            result["cv_summary"]["education_label"] = EDUCATION_LABELS.get(
                result["cv_summary"]["education_level"], "Unknown"
            )
            results.append(result)
        except Exception as e:
            errors.append({"filename": file.filename, "error": str(e)})

    # Sort by score descending
    results.sort(key=lambda r: r["score"], reverse=True)

    shortlisted = [r for r in results if r["shortlisted"]]
    rejected    = [r for r in results if not r["shortlisted"]]

    return jsonify({
        "job_role":        job_role,
        "total_processed": len(results),
        "shortlisted_count": len(shortlisted),
        "rejected_count":    len(rejected),
        "results":           results,
        "errors":            errors,
    })


if __name__ == "__main__":
    app.run(debug=True, port=5000)

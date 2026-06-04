# HireIQ Hospitality — Explainable ML CV Shortlisting System

> **Final Year Research Project** — An Explainable Machine Learning Model for Automated CV Shortlisting: A Solution for Entry-Level Jobs in the Hospitality Industry

---

## 📌 Project Overview

This system addresses **Objective 4** of the research: *To develop an explainable machine learning-based CV shortlisting model.*

It provides:
- **Automated CV shortlisting** for 4 entry-level hospitality roles
- **Full explainability** via SHAP (SHapley Additive exPlanations)
- **Fairness** through balanced class weights and demographic-neutral features
- **Transparency** — every decision shows *why* a CV was shortlisted or rejected

---

## 🏨 Supported Job Roles

| Role | Key Criteria |
|------|-------------|
| 🏨 Front Desk Receptionist | Communication, Customer Service, Computer Skills |
| 🍽️ Food & Beverage Server | Teamwork, Food Safety, Physical Stamina |
| 🧹 Housekeeping Attendant | Attention to Detail, Time Management, Cleanliness |
| 👨‍🍳 Kitchen Assistant | Food Preparation, Hygiene, Knife Skills |

---

## 🤖 ML Pipeline

```
CV Upload (PDF/DOCX)
    ↓
cv_parser.py         — Extract text & features (34 features)
    ↓
Random Forest        — Predict shortlisting probability
    ↓
SHAP TreeExplainer   — Compute feature contributions
    ↓
Results + Explanation — Score, decision, top features, recommendations
```

### Feature Categories (34 total)
- **Education Level** — O/L → Degree (encoded 0–4)
- **Experience** — Years of relevant work
- **20 Skills** — Domain-specific hospitality skills
- **7 Certifications** — Industry certifications
- **Extras** — Cover letter, references, GPA equivalent

---

## 🗂️ Project Structure

```
cv-shortlisting/
├── backend/
│   ├── app.py                    # Flask REST API
│   ├── requirements.txt
│   ├── model/
│   │   ├── train_model.py        # Training pipeline
│   │   ├── predict.py            # Prediction + SHAP
│   │   └── cv_parser.py          # PDF/DOCX feature extraction
│   └── data/
│       └── generate_dataset.py   # Synthetic dataset generator
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── pages/
│   │   │   ├── Home.jsx          # Landing page
│   │   │   ├── Upload.jsx        # CV upload interface
│   │   │   ├── Results.jsx       # SHAP results dashboard
│   │   │   ├── BatchResults.jsx  # Multi-CV ranked shortlist
│   │   │   └── ModelInfo.jsx     # Model metrics page
│   │   └── components/
│   │       └── Navbar.jsx
│   └── package.json
│
└── README.md
```

---

## 🚀 Setup & Running

### 1. Backend (Python Flask)

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate       # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Generate training dataset
python data/generate_dataset.py

# Train the model (creates rf_model.pkl, shap_explainer.pkl)
python model/train_model.py

# Start API server
python app.py
# → Runs at http://localhost:5000
```

### 2. Frontend (React)

```bash
cd frontend
npm install
npm start
# → Runs at http://localhost:3000
```

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Health check |
| `GET` | `/api/job-roles` | Available roles & criteria |
| `GET` | `/api/model-info` | Metrics & feature importances |
| `POST` | `/api/predict` | Single CV shortlisting |
| `POST` | `/api/batch-predict` | Multiple CVs → ranked shortlist |

### Example: Single CV Prediction
```bash
curl -X POST http://localhost:5000/api/predict \
  -F "cv=@my_cv.pdf" \
  -F "job_role=Front Desk Receptionist"
```

### Response
```json
{
  "job_role": "Front Desk Receptionist",
  "score": 73.2,
  "decision": "Shortlisted",
  "shortlisted": true,
  "threshold": 50.0,
  "top_features": [
    {"label": "Customer Service", "shap_value": 0.0842, "impact": "positive"},
    {"label": "Communication Skills", "shap_value": 0.0721, "impact": "positive"}
  ],
  "recommendations": [],
  "cv_summary": {
    "education_level": 3,
    "experience_years": 2,
    "skills_detected": 12,
    "certs_detected": 2
  }
}
```

---

## ⚖️ Fairness & Ethics

- **Balanced class weights** — prevents bias toward majority class
- **No demographic features** — age, gender, ethnicity are excluded as predictors
- **Full transparency** — SHAP values explain every decision
- **Recommendations** — rejected candidates receive actionable improvement tips
- Designed to **assist**, not replace, human recruitment judgment

---

## 📊 Model Performance (Expected)

| Metric | Value |
|--------|-------|
| Accuracy | ~88–92% |
| F1 Score | ~0.87–0.91 |
| ROC-AUC | ~0.93–0.96 |
| 5-Fold CV F1 | ~0.86 ± 0.03 |

---

## 🔬 Research Context

This project fulfils **Specific Objective 4** of the study:
> *"To develop an explainable machine learning based CV shortlisting model"*

Built on findings from Objectives 1–3:
- Weaknesses of existing systems (black-box decisions, lack of fairness)
- Essential features from recruiter surveys (skills, education, experience, certifications)
- Hospitality industry application patterns from primary data collection

---

## 🛠️ Technologies

**Backend:** Python, Flask, scikit-learn, SHAP, pdfplumber, python-docx  
**Frontend:** React 18, React Router, Recharts, react-dropzone  
**ML Model:** Random Forest Classifier  
**Explainability:** SHAP TreeExplainer

---

*Final Year Research Project — Department of [Your Department] — [Your University]*

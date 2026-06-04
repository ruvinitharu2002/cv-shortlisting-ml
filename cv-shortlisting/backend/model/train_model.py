"""
ML Training Pipeline — CV Shortlisting for Hospitality Entry-Level Jobs
Model: Random Forest Classifier + SHAP Explainability
"""

import pandas as pd
import numpy as np
import pickle, os, json, warnings
warnings.filterwarnings("ignore")

from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split, StratifiedKFold, cross_val_score
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import classification_report, confusion_matrix, roc_auc_score, accuracy_score, f1_score
import shap

BASE_DIR  = os.path.dirname(os.path.abspath(__file__))
DATA_PATH = os.path.join(BASE_DIR, "../data/hospitality_cv_dataset.csv")
MODEL_DIR = BASE_DIR
os.makedirs(MODEL_DIR, exist_ok=True)


def load_and_preprocess(path):
    df = pd.read_csv(path)
    le = LabelEncoder()
    df["job_role_encoded"] = le.fit_transform(df["job_role"])
    feature_cols = [c for c in df.columns if c not in ["shortlisted", "job_role"]]
    X = df[feature_cols]
    y = df["shortlisted"]
    return X, y, le, feature_cols


def train_model(X, y):
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.20, random_state=42, stratify=y)
    model = RandomForestClassifier(
        n_estimators=200, max_depth=12, min_samples_split=5,
        min_samples_leaf=2, class_weight="balanced", random_state=42, n_jobs=-1
    )
    model.fit(X_train, y_train)

    y_pred  = model.predict(X_test)
    y_proba = model.predict_proba(X_test)[:, 1]

    print("\n" + "="*60)
    print("  MODEL EVALUATION RESULTS")
    print("="*60)
    print(f"  Accuracy  : {accuracy_score(y_test, y_pred):.4f}")
    print(f"  F1 Score  : {f1_score(y_test, y_pred):.4f}")
    print(f"  ROC-AUC   : {roc_auc_score(y_test, y_proba):.4f}")
    print("\nClassification Report:")
    print(classification_report(y_test, y_pred, target_names=["Rejected","Shortlisted"]))
    print("\nConfusion Matrix:")
    print(confusion_matrix(y_test, y_pred))

    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    cv_scores = cross_val_score(model, X, y, cv=cv, scoring="f1", n_jobs=-1)
    print(f"\n5-Fold CV F1: {cv_scores.mean():.4f} ± {cv_scores.std():.4f}")
    print("="*60 + "\n")

    metrics = {
        "accuracy":    round(accuracy_score(y_test, y_pred), 4),
        "f1_score":    round(f1_score(y_test, y_pred), 4),
        "roc_auc":     round(roc_auc_score(y_test, y_proba), 4),
        "cv_f1_mean":  round(cv_scores.mean(), 4),
        "cv_f1_std":   round(cv_scores.std(), 4),
    }
    return model, X_train, X_test, y_test, metrics


def compute_shap(model, X_train, X_test, feature_cols):
    print("Computing SHAP values...")
    explainer   = shap.TreeExplainer(model)
    shap_values = explainer.shap_values(X_test)

    sv = np.array(shap_values)
    if isinstance(shap_values, list):
        shap_class1 = np.array(shap_values[1])
    elif sv.ndim == 3:
        shap_class1 = sv[:, :, 1]
    else:
        shap_class1 = sv

    mean_shap = np.abs(shap_class1).mean(axis=0).flatten()

    importance_df = pd.DataFrame({
        "feature":       list(feature_cols),
        "mean_shap":     list(mean_shap),
        "rf_importance": list(model.feature_importances_),
    }).sort_values("mean_shap", ascending=False)

    print("\nTop 15 Features by SHAP Importance:")
    print(importance_df.head(15).to_string(index=False))
    return explainer, shap_class1, importance_df


def save_artifacts(model, explainer, le, feature_cols, metrics, importance_df):
    with open(os.path.join(MODEL_DIR, "rf_model.pkl"), "wb") as f:
        pickle.dump(model, f)
    with open(os.path.join(MODEL_DIR, "shap_explainer.pkl"), "wb") as f:
        pickle.dump(explainer, f)
    with open(os.path.join(MODEL_DIR, "label_encoder.pkl"), "wb") as f:
        pickle.dump(le, f)
    with open(os.path.join(MODEL_DIR, "feature_cols.json"), "w") as f:
        json.dump(list(feature_cols), f)
    with open(os.path.join(MODEL_DIR, "metrics.json"), "w") as f:
        json.dump(metrics, f)
    importance_df.to_csv(os.path.join(MODEL_DIR, "feature_importance.csv"), index=False)
    print("✅ All artifacts saved!")


if __name__ == "__main__":
    print("🔄 Loading dataset...")
    X, y, le, feature_cols = load_and_preprocess(DATA_PATH)
    print(f"   Dataset: {len(X)} samples | {len(feature_cols)} features")

    print("🔄 Training Random Forest model...")
    model, X_train, X_test, y_test, metrics = train_model(X, y)

    print("🔄 Computing SHAP explanations...")
    explainer, shap_vals, importance_df = compute_shap(model, X_train, X_test, feature_cols)

    print("🔄 Saving all artifacts...")
    save_artifacts(model, explainer, le, feature_cols, metrics, importance_df)

    print("\n🎉 Training pipeline complete!")

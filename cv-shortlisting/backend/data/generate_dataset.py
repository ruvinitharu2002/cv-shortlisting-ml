"""
Synthetic CV Dataset Generator for Hospitality Entry-Level Jobs
Generates realistic labeled training data based on survey-informed criteria.
4 Job Roles: Front Desk Receptionist, F&B Server, Housekeeping Attendant, Kitchen Assistant
"""

import pandas as pd
import numpy as np
import random
import os

random.seed(42)
np.random.seed(42)

# ── Job role definitions ────────────────────────────────────────────────────
JOB_ROLES = {
    "Front Desk Receptionist": {
        "required_skills": ["communication", "computer_skills", "customer_service", "multitasking"],
        "preferred_skills": ["foreign_language", "phone_etiquette", "booking_software"],
        "min_education": 1,          # 0=none, 1=O/L, 2=A/L, 3=diploma, 4=degree
        "experience_boost": True,
        "certifications": ["hospitality_cert", "english_proficiency", "it_cert"],
    },
    "Food & Beverage Server": {
        "required_skills": ["customer_service", "communication", "physical_stamina", "teamwork"],
        "preferred_skills": ["food_safety", "upselling", "foreign_language"],
        "min_education": 0,
        "experience_boost": True,
        "certifications": ["food_safety_cert", "hospitality_cert"],
    },
    "Housekeeping Attendant": {
        "required_skills": ["attention_to_detail", "physical_stamina", "time_management", "cleanliness"],
        "preferred_skills": ["chemical_handling", "teamwork", "inventory_management"],
        "min_education": 0,
        "experience_boost": False,
        "certifications": ["housekeeping_cert", "health_safety_cert"],
    },
    "Kitchen Assistant": {
        "required_skills": ["food_preparation", "hygiene", "physical_stamina", "teamwork"],
        "preferred_skills": ["knife_skills", "kitchen_equipment", "inventory_management"],
        "min_education": 0,
        "experience_boost": False,
        "certifications": ["food_safety_cert", "culinary_cert", "health_safety_cert"],
    },
}

ALL_SKILLS = [
    "communication", "computer_skills", "customer_service", "multitasking",
    "foreign_language", "phone_etiquette", "booking_software",
    "physical_stamina", "teamwork", "food_safety", "upselling",
    "attention_to_detail", "time_management", "cleanliness",
    "chemical_handling", "inventory_management",
    "food_preparation", "hygiene", "knife_skills", "kitchen_equipment",
]

ALL_CERTS = [
    "hospitality_cert", "english_proficiency", "it_cert",
    "food_safety_cert", "culinary_cert", "housekeeping_cert",
    "health_safety_cert",
]

EDUCATION_LABELS = ["No Formal", "O/L", "A/L", "Diploma", "Degree+"]


def education_level(job_info):
    min_ed = job_info["min_education"]
    weights = [0.05, 0.25, 0.35, 0.25, 0.10]
    # Shift weights up based on minimum
    for i in range(min_ed):
        weights[i] = 0
    total = sum(weights)
    weights = [w / total for w in weights]
    return np.random.choice(len(EDUCATION_LABELS), p=weights)


def generate_candidate(job_name, job_info, shortlisted):
    """Generate one synthetic CV record."""
    row = {"job_role": job_name, "shortlisted": int(shortlisted)}

    # Education
    if shortlisted:
        ed = max(job_info["min_education"], education_level(job_info))
        ed = min(ed + np.random.randint(0, 2), 4)
    else:
        ed = np.random.randint(0, job_info["min_education"] + 2)
    row["education_level"] = ed

    # Experience (years)
    if shortlisted:
        exp = np.random.choice([0, 1, 2, 3, 4, 5], p=[0.10, 0.20, 0.25, 0.25, 0.12, 0.08])
    else:
        exp = np.random.choice([0, 1, 2, 3, 4, 5], p=[0.35, 0.30, 0.20, 0.10, 0.03, 0.02])
    row["experience_years"] = exp

    # Skills
    for skill in ALL_SKILLS:
        is_required = skill in job_info["required_skills"]
        is_preferred = skill in job_info["preferred_skills"]

        if shortlisted:
            if is_required:
                prob = random.uniform(0.75, 0.98)
            elif is_preferred:
                prob = random.uniform(0.45, 0.75)
            else:
                prob = random.uniform(0.10, 0.35)
        else:
            if is_required:
                prob = random.uniform(0.20, 0.55)
            elif is_preferred:
                prob = random.uniform(0.10, 0.40)
            else:
                prob = random.uniform(0.05, 0.25)

        row[f"skill_{skill}"] = int(random.random() < prob)

    # Certifications
    for cert in ALL_CERTS:
        is_relevant = cert in job_info["certifications"]
        if shortlisted:
            prob = random.uniform(0.45, 0.85) if is_relevant else random.uniform(0.05, 0.20)
        else:
            prob = random.uniform(0.05, 0.30) if is_relevant else random.uniform(0.02, 0.10)
        row[f"cert_{cert}"] = int(random.random() < prob)

    # Additional features
    row["age"] = np.random.randint(18, 35) if shortlisted else np.random.randint(16, 45)
    row["has_references"] = int(random.random() < (0.80 if shortlisted else 0.40))
    row["cover_letter"] = int(random.random() < (0.70 if shortlisted else 0.35))
    row["gpa_equivalent"] = round(random.uniform(2.8, 4.0) if shortlisted else random.uniform(1.5, 3.5), 2)

    return row


def generate_dataset(n_per_role=300):
    records = []
    for job_name, job_info in JOB_ROLES.items():
        shortlisted_count = int(n_per_role * 0.40)   # 40% shortlisted (realistic ratio)
        rejected_count = n_per_role - shortlisted_count

        for _ in range(shortlisted_count):
            records.append(generate_candidate(job_name, job_info, shortlisted=True))
        for _ in range(rejected_count):
            records.append(generate_candidate(job_name, job_info, shortlisted=False))

    df = pd.DataFrame(records)
    df = df.sample(frac=1, random_state=42).reset_index(drop=True)
    return df


if __name__ == "__main__":
    df = generate_dataset(n_per_role=300)
    out_path = os.path.join(os.path.dirname(__file__), "hospitality_cv_dataset.csv")
    df.to_csv(out_path, index=False)
    print(f"✅ Dataset generated: {len(df)} records")
    print(f"   Shortlisted: {df['shortlisted'].sum()} | Rejected: {(df['shortlisted'] == 0).sum()}")
    print(f"   Columns: {len(df.columns)}")
    print(df['job_role'].value_counts())

"""
IBM Case Study: E-Commerce Customer Churn Early Warning System
Author: T. Kaushal (Roll No: A24126511050 | IBM ID: IBMQ2DST1691)
Module: AI & ML (Module 6) | Anil Nerukonda Institute of Technology and Sciences

Machine Learning Training & Comparative Evaluation Script
Models: Logistic Regression, Decision Tree Classifier, Random Forest Classifier
"""

import os
import json
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score, f1_score,
    roc_auc_score, confusion_matrix, classification_report
)

def main():
    print("=" * 70)
    print("IBM CASE STUDY: E-COMMERCE CUSTOMER CHURN EARLY WARNING SYSTEM")
    print("Author: T. Kaushal (Roll: A24126511050 | IBM ID: IBMQ2DST1691)")
    print("=" * 70)

    # 1. Load Dataset
    data_path = "dataset.csv"
    if not os.path.exists(data_path):
        print(f"Dataset '{data_path}' not found. Generating new dataset...")
        import generate_dataset

    df = pd.read_csv(data_path)
    print(f"\n[1] Dataset Loaded: {df.shape[0]} rows, {df.shape[1]} columns")
    print(f"Columns: {list(df.columns)}")

    # 2. Features and Target Selection
    feature_cols = [
        "AccountAge_Months",
        "UsageFrequency_PerMonth",
        "MonthlySpending_USD",
        "CustomerActivityScore",
        "SupportTickets",
        "DaysSinceLastLogin"
    ]
    target_col = "Churn"

    X = df[feature_cols]
    y = df[target_col]

    print(f"\nClass Distribution:\n{y.value_counts(normalize=True).mul(100).round(2).astype(str) + '%'}")

    # 3. Train-Test Split (80% Train, 20% Test)
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.20, random_state=42, stratify=y
    )
    print(f"\n[2] Train-Test Split: {len(X_train)} Train instances, {len(X_test)} Test instances")

    # 4. Feature Scaling for Linear Models
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)

    # 5. Define Models
    models = {
        "Logistic Regression": {
            "model": LogisticRegression(random_state=42, max_iter=500),
            "use_scaled": True
        },
        "Decision Tree": {
            "model": DecisionTreeClassifier(max_depth=6, random_state=42),
            "use_scaled": False
        },
        "Random Forest": {
            "model": RandomForestClassifier(n_estimators=100, max_depth=8, random_state=42),
            "use_scaled": False
        }
    }

    results = {}

    print("\n" + "=" * 70)
    print("MODEL EVALUATION & BENCHMARKING (Section 6 & 7 of IBM Report)")
    print("=" * 70)

    for name, config in models.items():
        clf = config["model"]
        is_scaled = config["use_scaled"]

        # Train
        X_tr = X_train_scaled if is_scaled else X_train
        X_te = X_test_scaled if is_scaled else X_test

        clf.fit(X_tr, y_train)

        # Predict
        y_pred = clf.predict(X_te)
        y_prob = clf.predict_proba(X_te)[:, 1] if hasattr(clf, "predict_proba") else y_pred

        # Metrics
        acc = accuracy_score(y_test, y_pred)
        prec = precision_score(y_test, y_pred)
        rec = recall_score(y_test, y_pred)
        f1 = f1_score(y_test, y_pred)
        auc = roc_auc_score(y_test, y_prob)
        cm = confusion_matrix(y_test, y_pred)

        results[name] = {
            "Accuracy": round(acc * 100, 2),
            "Precision": round(prec * 100, 2),
            "Recall": round(rec * 100, 2),
            "F1_Score": round(f1 * 100, 2),
            "ROC_AUC": round(auc, 4),
            "Confusion_Matrix": cm.tolist()
        }

        print(f"\n--- {name.upper()} ---")
        print(f"Accuracy:  {acc * 100:.2f}%")
        print(f"Precision: {prec * 100:.2f}%")
        print(f"Recall:    {rec * 100:.2f}%")
        print(f"F1-Score:  {f1 * 100:.2f}%")
        print(f"ROC-AUC:   {auc:.4f}")
        print("Confusion Matrix:")
        print(f"  [TN={cm[0][0]:3d}, FP={cm[0][1]:3d}]")
        print(f"  [FN={cm[1][0]:3d}, TP={cm[1][1]:3d}]")

    # 6. Feature Importance from Random Forest
    rf_clf = models["Random Forest"]["model"]
    feature_importances = dict(zip(feature_cols, [round(float(val), 4) for val in rf_clf.feature_importances_]))
    sorted_importances = dict(sorted(feature_importances.items(), key=lambda item: item[1], reverse=True))

    print("\n" + "=" * 70)
    print("FEATURE IMPORTANCE RANKINGS (Random Forest Gini Impurity)")
    print("=" * 70)
    for feat, imp in sorted_importances.items():
        print(f"  {feat:28s}: {imp * 100:.2f}%")

    # Save summary metrics to JSON
    summary = {
        "project": "IBM Case Study: E-Commerce Customer Churn Early Warning System",
        "author": "T. Kaushal",
        "models": results,
        "feature_importances": sorted_importances
    }

    with open("model_results.json", "w", encoding="utf-8") as f:
        json.dump(summary, f, indent=2)

    print(f"\nModel evaluation results successfully saved to 'model_results.json'.")
    print("=" * 70)

if __name__ == "__main__":
    main()

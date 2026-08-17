# IBM Case Study: E-Commerce Customer Churn Early Warning System

**Author:** T. Kaushal  
**Roll No:** A24126511050  
**IBM ID:** IBMQ2DST1691  
**Department:** Information Technology  
**College:** Anil Nerukonda Institute of Technology and Sciences (ANITS)  
**Module:** AI & ML (Module 6, UG Level U1)  

---

## 🌟 Executive Overview
This repository contains the complete interactive prototype and machine learning pipeline for the **IBM Case Study: E-Commerce Customer Churn Early Warning System**.

Online e-commerce platforms spend substantial marketing capital acquiring new customers. However, retaining existing high-value customers is often far more profitable. This system shifts customer retention from **reactive** (noticing a customer left after the fact) to **proactive** (predicting early disengagement signals and triggering automated retention playbooks before churn occurs).

---

## 🚀 Key Features of the Prototype

### 1. 🎯 Live Risk Predictor & What-If Simulator
- Real-time customer churn probability calculation.
- Dynamic SVG radial risk gauge with risk tiers (**Low Risk**, **Medium Risk**, **High Risk**).
- Explainable AI feature contribution waterfall bars.
- 1-Click Automated Retention Action Center (Instant Promo Code generator, Loyalty Bonus Boost, AI Retention Email Composer).

### 2. 👥 Customer Portfolio & Early Warning Grid
- Searchable and filterable customer database with 1,200+ records.
- Filter by Risk Level (High, Medium, Low) and Spending Tier (VIP accounts).
- Inspect any customer directly inside the What-If Simulator with a single click.
- Export at-risk accounts to CSV for marketing campaigns.

### 3. 📊 Exploratory Data Analysis (EDA) Interactive Hub
- **Usage Frequency vs. Monthly Spending** scatter visualization.
- **Churn across Account Age Cohorts** bar breakdown (<6m, 6-12m, 1-2yr, 2-3yr, 3yr+).
- **Customer Activity vs. Churn Likelihood** line/bar dual-axis trend.
- **Risk Tier Segmentation** doughnut breakdown.

### 4. 🧠 ML Model Evaluation & Benchmark Matrix
- Side-by-side performance benchmarking:
  - **Random Forest Classifier** (Top Performer: 98.8% Acc, 0.998 ROC-AUC)
  - **Decision Tree Classifier** (96.7% Acc, 0.950 ROC-AUC)
  - **Logistic Regression** (99.2% Acc, 0.999 ROC-AUC)
- Dynamic Confusion Matrix with interactive **Classification Threshold Slider** (0.10 to 0.90) to manage the Precision-Recall retention trade-off.

### 5. 💼 Business Retention Strategy & ROI Calculator
- Interactive retention budget & campaign ROI simulator.
- Calculates saved customer count, protected annualized revenue ($), campaign costs, and Net ROI (3,000%+).

### 6. 📖 IBM Case Study Report & Methodology Explorer
- Complete interactive digital documentation for all 11 sections of the report.

---

## 📁 Repository Structure
```
├── index.html            # Main Interactive Dashboard UI
├── styles.css            # IBM Carbon Dark Theme & Glassmorphic Styling
├── app.js                # Frontend Application & Client-Side Inference Engine
├── dataset.csv           # 1,200 Customer Records Dataset
├── generate_dataset.py   # Dataset Generator Script
├── train_models.py       # Scikit-Learn Model Training & Evaluation Pipeline
├── churn_analysis.ipynb  # End-to-End Jupyter Notebook Workflow
├── model_results.json    # Exported ML Metrics & Feature Importances
└── README.md             # Project Documentation
```

---

## 💻 How to Run the Prototype

### Option 1: Direct Browser Launch
Simply open `index.html` in any modern web browser (Google Chrome, Microsoft Edge, Firefox, Safari).

### Option 2: Local HTTP Server (Python / Node)
```bash
# Using Python
python -m http.server 8000

# Open http://localhost:8000 in your browser
```

### Option 3: Run the Machine Learning Training Pipeline
```bash
python train_models.py
```

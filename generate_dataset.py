"""
Dataset Generator for IBM Case Study:
E-Commerce Customer Churn Early Warning System
Author: T. Kaushal (Roll No: A24126511050 | IBM ID: IBMQ2DST1691)
"""

import csv
import random
import math

random.seed(42)

NUM_CUSTOMERS = 1200
OUTPUT_CSV = "dataset.csv"

FIRST_NAMES = [
    "Aarav", "Aditi", "Rohan", "Sneha", "Vikram", "Pooja", "Rahul", "Ananya",
    "Kavya", "Siddharth", "Neha", "Arjun", "Priya", "Manish", "Divya", "Sanjay",
    "Meera", "Deepak", "Ritu", "Amit", "Nisha", "Karan", "Shweta", "Varun",
    "Alex", "Jordan", "Taylor", "Morgan", "Sam", "Chris", "Emma", "Liam"
]
LAST_NAMES = [
    "Sharma", "Verma", "Patel", "Reddy", "Gupta", "Rao", "Nair", "Iyer",
    "Mehta", "Singh", "Joshi", "Bose", "Das", "Chopra", "Kulkarni", "Deshmukh",
    "Smith", "Johnson", "Williams", "Brown", "Jones", "Miller", "Davis", "Wilson"
]

rows = []

for i in range(1, NUM_CUSTOMERS + 1):
    cust_id = f"CUST-{1000 + i}"
    name = f"{random.choice(FIRST_NAMES)} {random.choice(LAST_NAMES)}"
    
    account_age = random.randint(1, 60)
    profile_type = random.choices(["engaged", "average", "disengaging", "new"], weights=[0.4, 0.3, 0.2, 0.1])[0]
    
    if profile_type == "engaged":
        usage_freq = random.randint(18, 50)
        monthly_spend = round(random.uniform(120.0, 480.0), 2)
        activity_score = round(random.uniform(7.5, 9.8), 1)
        support_tickets = random.choices([0, 1, 2], weights=[0.7, 0.25, 0.05])[0]
        days_last_login = random.randint(1, 7)
    elif profile_type == "average":
        usage_freq = random.randint(8, 22)
        monthly_spend = round(random.uniform(60.0, 220.0), 2)
        activity_score = round(random.uniform(5.0, 7.4), 1)
        support_tickets = random.choices([0, 1, 2, 3], weights=[0.5, 0.3, 0.15, 0.05])[0]
        days_last_login = random.randint(4, 20)
    elif profile_type == "disengaging":
        usage_freq = random.randint(1, 8)
        monthly_spend = round(random.uniform(15.0, 110.0), 2)
        activity_score = round(random.uniform(1.2, 4.8), 1)
        support_tickets = random.choices([1, 2, 3, 4, 5], weights=[0.2, 0.3, 0.25, 0.15, 0.1])[0]
        days_last_login = random.randint(18, 75)
    else: # new
        account_age = random.randint(1, 4)
        usage_freq = random.randint(3, 25)
        monthly_spend = round(random.uniform(25.0, 300.0), 2)
        activity_score = round(random.uniform(4.0, 8.5), 1)
        support_tickets = random.choices([0, 1, 2], weights=[0.6, 0.3, 0.1])[0]
        days_last_login = random.randint(1, 25)

    # Multi-factor churn score logic reflecting report formulas
    logit = (
        1.8
        - (0.035 * account_age)
        - (0.085 * usage_freq)
        - (0.0035 * monthly_spend)
        - (0.45 * activity_score)
        + (0.35 * support_tickets)
        + (0.048 * days_last_login)
        + random.uniform(-0.4, 0.4)
    )
    
    churn_probability = 1.0 / (1.0 + math.exp(-logit))
    churn_probability = max(0.01, min(0.99, round(churn_probability, 3)))
    
    churn = 1 if churn_probability >= 0.50 else 0
    
    if churn_probability >= 0.65:
        risk_level = "High"
    elif churn_probability >= 0.35:
        risk_level = "Medium"
    else:
        risk_level = "Low"
        
    rows.append({
        "CustomerID": cust_id,
        "CustomerName": name,
        "AccountAge_Months": account_age,
        "UsageFrequency_PerMonth": usage_freq,
        "MonthlySpending_USD": monthly_spend,
        "CustomerActivityScore": activity_score,
        "SupportTickets": support_tickets,
        "DaysSinceLastLogin": days_last_login,
        "ChurnProbability": churn_probability,
        "RiskLevel": risk_level,
        "Churn": churn
    })

fieldnames = [
    "CustomerID", "CustomerName", "AccountAge_Months", "UsageFrequency_PerMonth",
    "MonthlySpending_USD", "CustomerActivityScore", "SupportTickets",
    "DaysSinceLastLogin", "ChurnProbability", "RiskLevel", "Churn"
]

with open(OUTPUT_CSV, mode="w", newline="", encoding="utf-8") as f:
    writer = csv.DictWriter(f, fieldnames=fieldnames)
    writer.writeheader()
    writer.writerows(rows)

print(f"Successfully generated {len(rows)} records in '{OUTPUT_CSV}'.")

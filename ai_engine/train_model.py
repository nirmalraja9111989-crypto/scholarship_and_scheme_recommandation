import pandas as pd
from sklearn.tree import DecisionTreeClassifier
import joblib
import os

print("Initializing Decision Tree Classifier for Scholarship Data...")

# Sample Data: [Income, Marks, Community_Encoded(1=BC, 2=MBC, 3=SC/ST)]
data = {
    'income': [50000, 300000, 150000, 80000, 400000],
    'marks': [85, 60, 92, 75, 40],
    'community': [1, 2, 3, 1, 2],
    'eligible_for_premium': [1, 0, 1, 1, 0] # 1=Yes, 0=No
}

df = pd.DataFrame(data)
X = df[['income', 'marks', 'community']]
y = df['eligible_for_premium']

# Train the model
model = DecisionTreeClassifier(max_depth=3)
model.fit(X, y)

# Ensure models directory exists
os.makedirs("models", exist_ok=True)

# Save the trained model
model_path = "models/scholarship_decision_tree.pkl"
joblib.dump(model, model_path)
print(f"Model successfully trained and saved to {model_path}")
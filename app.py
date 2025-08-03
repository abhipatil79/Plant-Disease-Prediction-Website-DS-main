from flask import Flask, request, jsonify
from collections import defaultdict
import json

app = Flask(__name__)

# Sample disease-symptom relationships (in a real app, this would come from your ML model)
disease_db = {
    "Nitrogen Deficiency": ["Yellow leaves", "Stunted growth"],
    "Bacterial Leaf Spot": ["Brown spots"],
    "Fusarium Wilt": ["Yellow leaves", "Wilting"],
    "Powdery Mildew": ["White powdery substance"],
    "Root Rot": ["Wilting"],
    # Add more diseases and symptoms as needed
}

@app.route('/analyze', methods=['POST'])
def analyze():
    data = request.json
    symptoms = data.get('symptoms', [])
    min_support = float(data.get('support', 30)) / 100
    min_confidence = float(data.get('confidence', 70)) / 100
    
    # Find diseases that match the symptoms (this is simplified)
    symptom_counts = defaultdict(int)
    disease_scores = defaultdict(float)
    
    # Count how many symptoms support each disease
    for symptom in symptoms:
        for disease, disease_symptoms in disease_db.items():
            if symptom in disease_symptoms:
                symptom_counts[disease] += 1
    
    # Calculate confidence scores
    total_symptoms = len(symptoms)
    results = []
    for disease, count in symptom_counts.items():
        support = count / total_symptoms
        if support >= min_support:
            confidence = count / len(disease_db[disease])
            if confidence >= min_confidence:
                results.append({
                    "disease": disease,
                    "confidence": confidence,
                    "support": support
                })
    
    # Sort by confidence
    results.sort(key=lambda x: x['confidence'], reverse=True)
    
    return jsonify({
        "status": "success",
        "results": results
    })

if __name__ == '__main__':
    app.run(debug=True)
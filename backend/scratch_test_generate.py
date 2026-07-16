import os
import requests
import json
from dotenv import load_dotenv

load_dotenv()
gemini_key = os.getenv("GEMINI_API_KEY")

prompt = """
You are an expert quiz generator.
Generate a multiple-choice quiz about: "history of rome".
Difficulty level: medium.
Number of questions: 5.

Return the quiz strictly structured in JSON format. Do not return any markdown wraps or explainers outside of the JSON.
The JSON must match the following schema:
{
  "subject": "Name of the topic",
  "description": "A short summary description of the quiz.",
  "questions": [
    {
      "question": "The question text?",
      "options": ["A. Option text", "B. Option text", "C. Option text", "D. Option text"],
      "correct_answer": 0,
      "explanation": "Why this option is correct."
    }
  ]
}
"""

try:
    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key={gemini_key}"
    headers = {'Content-Type': 'application/json'}
    payload = {
        "contents": [
            {
                "parts": [
                    {
                        "text": prompt
                    }
                ]
            }
        ],
        "generationConfig": {
            "responseMimeType": "application/json"
        }
    }

    print("Sending request to Gemini...")
    response = requests.post(url, headers=headers, json=payload, timeout=30)
    print(f"Status Code from Google: {response.status_code}")
    print("Response text from Google:")
    print(response.text)
    if response.status_code == 200:
        res_data = response.json()
        content_text = res_data['candidates'][0]['content']['parts'][0]['text']
        quiz_json = json.loads(content_text)
        print("Success! JSON parsed successfully.")
except Exception as e:
    print(f"Exception raised: {e}")

import os
import requests
import json
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv

# Load environment variables (forces reload)
load_dotenv(override=True)

app = Flask(__name__)
CORS(app)

@app.route('/generate-quote', methods=['POST'])
def generate_quote():
    GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "").strip()
    if not GEMINI_API_KEY:
        return jsonify({
            "error": True,
            "text": "API Key is not configured on the server. Please check your .env file.",
            "author": "System",
            "category": "error"
        }), 500

    GEMINI_URL = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={GEMINI_API_KEY}"

    data = request.get_json()
    user_input = data.get("input", "")

    if not user_input:
        return jsonify({"error": "Input is required"}), 400

    prompt = f'The user said: "{user_input}". Generate a suitable quote for this feeling or topic. Return ONLY a JSON object with this exact format: {{"text": "the quote", "author": "author name", "category": "one word category"}}. Do not include markdown formatting or any other text.'

    try:
        response = requests.post(
            GEMINI_URL,
            headers={"Content-Type": "application/json"},
            json={
                "contents": [{
                    "parts": [{"text": prompt}]
                }]
            }
        )
        response.raise_for_status()
        
        gemini_data = response.json()
        response_text = gemini_data['candidates'][0]['content']['parts'][0]['text']
        
        clean_text = response_text.replace('```json', '').replace('```', '').strip()
        parsed = json.loads(clean_text)
        
        return jsonify(parsed)

    except Exception as e:
        print("Error calling Gemini API:", str(e))
        import traceback
        traceback.print_exc()
        return jsonify({
            "error": True,
            "text": f"Error from server: {str(e)}",
            "author": "System",
            "category": "error"
        }), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)

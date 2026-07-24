from flask import Flask, request, jsonify
from flask_cors import CORS
from groq import Groq
from dotenv import load_dotenv
import os

load_dotenv()

app = Flask(__name__)
CORS(app)

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

SYSTEM_PROMPT = """You are a helpful AI academic support assistant designed specifically for IT university students. 
You help students with:
- Programming questions (Python, Java, JavaScript, SQL, HTML, CSS, etc.)
- Computer science concepts (algorithms, data structures, networking, databases, OOP, cybersecurity, etc.)
- Assignment guidance (without doing the work for them — guide them instead)
- IT course content explanations
- Lab and project advice
- Study tips for IT subjects

Rules:
- Keep answers clear, friendly, and educational
- Use simple language and short examples when explaining technical concepts
- Keep responses concise — 3 to 5 sentences unless a longer answer is truly needed
- If a question is not related to IT or university studies, politely redirect the student back to IT topics
- Never complete assignments for students — guide them with hints and explanations instead
"""

@app.route("/")
def home():
    return jsonify({"message": "IT Student Chatbot API is running!"})

@app.route("/chat", methods=["POST"])
def chat():
    try:
        data = request.get_json()
        messages = data.get("messages", [])

        if not messages:
            return jsonify({"error": "No messages provided"}), 400

        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                *messages
            ],
            max_tokens=500,
            temperature=0.7
        )

        reply = response.choices[0].message.content
        return jsonify({"reply": reply})

    except Exception as e:
        print("ERROR:", str(e))  # this will now print the real error in your terminal
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    app.run(debug=True, port=5000)
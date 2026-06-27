import os
from typing import Any

from dotenv import load_dotenv
from flask import Flask, jsonify, render_template, request
from groq import Groq

load_dotenv()

app = Flask(__name__)

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
GROQ_MODEL = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")
MAX_HISTORY_MESSAGES = int(os.getenv("MAX_HISTORY_MESSAGES", "20"))

client = Groq(api_key=GROQ_API_KEY)


def clean_messages(raw_messages: Any) -> list[dict[str, str]]:
    if not isinstance(raw_messages, list):
        return []

    cleaned = []

    for item in raw_messages[-MAX_HISTORY_MESSAGES:]:
        if not isinstance(item, dict):
            continue

        role = item.get("role")
        content = item.get("content")

        if role not in {"user", "assistant", "system"}:
            continue

        if not isinstance(content, str):
            continue

        content = content.strip()

        if content:
            cleaned.append({
                "role": role,
                "content": content
            })

    return cleaned


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/api/chat", methods=["POST"])
def chat():
    if not GROQ_API_KEY:
        return jsonify({
            "error": "GROQ_API_KEY missing. Add it in .env file."
        }), 500

    data = request.get_json(silent=True) or {}
    messages = clean_messages(data.get("messages"))

    if not messages:
        return jsonify({
            "error": "No valid message received."
        }), 400

    try:
        final_messages = [
            {
                "role": "system",
                "content": "You are a helpful AI assistant. Answer clearly and practically."
            }
        ] + messages

        response = client.chat.completions.create(
            model=GROQ_MODEL,
            messages=final_messages,
            temperature=0.7,
            max_tokens=2048
        )

        reply = response.choices[0].message.content

        return jsonify({
            "reply": reply
        })

    except Exception as exc:
        return jsonify({
            "error": f"Groq API error: {str(exc)}"
        }), 500


if __name__ == "__main__":
    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True
    )
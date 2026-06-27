# My AI Chatbot

A simple ChatGPT-like website using Flask + OpenAI API.

## Setup on Windows

```powershell
cd my_ai_chatbot
py -m venv .venv
.\.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
notepad .env
python app.py
```

Open:

```text
http://127.0.0.1:5000
```

## Important

Put your OpenAI API key inside `.env`:

```env
OPENAI_API_KEY=your_api_key_here
OPENAI_MODEL=gpt-5.5
```

Never put your API key inside browser JavaScript.
# Chatbot

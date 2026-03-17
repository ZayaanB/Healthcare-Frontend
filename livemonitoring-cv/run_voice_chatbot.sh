#!/bin/bash
cd "$(dirname "$0")/../backend"
if [ -d ".venv" ]; then
  .venv/bin/python voice_chatbot.py
else
  exec python3 voice_chatbot.py
fi

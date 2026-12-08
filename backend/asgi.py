"""Run with:  uvicorn asgi:app --reload"""
from app.main import create_app

app = create_app()

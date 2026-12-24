# Quote Garden

A Flask quote generator that fetches random quotes, displays them, and keeps the latest unique entries in SQLite.

## Run locally

```powershell
python -m pip install -r requirements.txt
python app.py
```

Open http://127.0.0.1:5000.

## API routes

- `GET /` - Quote Garden web page
- `GET /api/quote` - Fetch and save a quote
- `GET /api/history` - Get the latest 10 saved quotes

## Production

The app uses Gunicorn:

```text
gunicorn app:app
```

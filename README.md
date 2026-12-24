# Quote Generator with History

A beginner-friendly Flask web app that fetches a random quote from DummyJSON, displays it, and saves unique quotes in a local SQLite database. The latest 10 saved quotes remain visible after the server restarts. If the quotes service is unavailable, the page shows a friendly message instead of an error page.

![Quote Generator screenshot](screenshot.png)

## Built with
- Python 3.10+
- Flask (backend routes)
- Requests (server-side API request with a 5-second timeout)
- SQLite (persistent history and database-enforced duplicate prevention)
- HTML, CSS and JavaScript (frontend)

## Run it on Windows (PowerShell)
```powershell
cd quote-generator-with-history
python -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python app.py
```
Open http://127.0.0.1:5000.

macOS/Linux:
```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python app.py
```

## API routes
| Method | Path | Purpose |
|---|---|---|
| GET | `/` | Serve the web page |
| GET | `/api/quote` | Fetch a quote on the server, save it if unique, return it and latest 10 history items |
| GET | `/api/history` | Return latest 10 saved quotes |

## How it works
1. The browser requests `/api/quote` from Flask.
2. Flask requests `https://dummyjson.com/quotes/random` with a 5-second timeout.
3. Flask validates the quote and author, then uses a parameterized `INSERT OR IGNORE` statement.
4. SQLite's `UNIQUE(text, author)` constraint prevents duplicate quotes, including repeated API responses.
5. Flask returns the quote and latest 10 history records. The browser displays them using `textContent`.

## Test checklist
The included `mock_quotes_api.py` can simulate normal, failing, slow, repeated and invalid-JSON responses. Test each scenario as described below; record your actual result before submitting.

1. **Normal:** start `python mock_quotes_api.py`; fetch several quotes and check history.
2. **API failure:** run `python mock_quotes_api.py --fail 1`; the app should show a friendly message and preserve history.
3. **Timeout:** run `python mock_quotes_api.py --slow 8`; the app should respond with a friendly message after the 5-second timeout.
4. **Duplicates:** run `python mock_quotes_api.py --repeat`; repeated quotes should not create duplicate database rows.
5. **Invalid JSON:** run `python mock_quotes_api.py --bad-json`; a friendly message should appear.
6. **Restart:** stop and restart Flask, then reload the page; saved history should remain.
7. **History limit:** fetch more than 10 unique quotes; the page should show only the newest 10.

### Use the practice API
Start the mock server in one terminal:
```bash
python mock_quotes_api.py
```
In a second terminal, from this project directory, set the API URL and start Flask.
PowerShell:
```powershell
$env:QUOTES_API = "http://127.0.0.1:5055/quotes/random"
python app.py
```
macOS/Linux:
```bash
QUOTES_API=http://127.0.0.1:5055/quotes/random python app.py
```
Use `--fail 1`, `--slow 8`, `--repeat`, or `--bad-json` when starting the mock API to test error handling. Stop both servers when done. Open a fresh terminal without `QUOTES_API` to return to DummyJSON.

## Project structure
```text
app.py                 Flask routes, API handling, SQLite history
requirements.txt       Python dependencies
mock_quotes_api.py     Local API for testing failure and duplicate cases
static/index.html      Page markup
static/style.css       Responsive styling
static/app.js          Browser interaction and history rendering
quotes.db              Created automatically when the app runs (not committed)
screenshot.png         Add a screenshot of your running app here
```

## What I learned
- Calling external APIs safely from a Flask backend.
- Setting request timeouts and handling network/JSON errors.
- Persisting records in SQLite.
- Using a database `UNIQUE` constraint and `INSERT OR IGNORE` to avoid duplicates.
- Updating the page with JavaScript without injecting untrusted HTML.

## Credits
- Quotes API: [DummyJSON Quotes](https://dummyjson.com/docs/quotes)
- HTTP client: [Requests documentation](https://requests.readthedocs.io/en/latest/user/advanced/#timeouts)

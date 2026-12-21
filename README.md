# UniTask - Online deployment starter

## Included
- Invite-code registration
- Login/logout with hashed passwords
- Per-user task ownership
- PostgreSQL support through DATABASE_URL
- CSRF protection for forms and task API
- Existing timer, focus zone, dashboard and task UI

## Local setup (Windows PowerShell)
1. Open this folder in VS Code.
2. Create and activate a virtual environment:
   `py -m venv .venv`
   `.venv\\Scripts\\Activate.ps1`
3. Install:
   `pip install -r requirements.txt`
4. Set environment variables for this terminal:
   `$env:SECRET_KEY = "a-long-random-secret"`
   `$env:INVITE_CODE = "your-private-invite-code"`
5. Run:
   `python app.py`
6. Open http://127.0.0.1:5000

## Render environment variables
- SECRET_KEY: use a long random secret, not a guessable word
- INVITE_CODE: share privately only with friends you want to invite
- DATABASE_URL: use the Internal Database URL from your Render PostgreSQL database

Build command: `pip install -r requirements.txt`
Start command: `gunicorn app:app`

Do not commit .env files, passwords, SECRET_KEY, INVITE_CODE, or database credentials.
Registration is invite-only. Anyone who knows the invite code can register, so share it privately and rotate it if it leaks.
The free Render web service may sleep when idle; check current Render plan and database retention terms before relying on it for permanent data.

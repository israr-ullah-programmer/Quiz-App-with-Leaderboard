# Quizly

Quizly is a quiz app with a Python HTTP server, SQLite-backed accounts and scores, and optional email notifications.

## Run locally

1. Install Python 3.10 or newer.
2. Open a terminal in this folder and run:

   ```powershell
   python server.py
   ```

3. Open <http://127.0.0.1:8000>.

Players can create an account with their display name, email, and password, then sign in from another browser connected to the same server. Passwords are stored as PBKDF2-HMAC-SHA256 hashes; the browser receives an HTTP-only session cookie. The server creates a SQLite database at `~/.quizly/quizly.sqlite3` (on Windows, under your user profile). Existing nickname-only scores remain on the leaderboard but are not attached to an account.

## Email score notifications

During sign-up, players are told that their name and email address will be sent to **israranone@gmail.com** when they create an account. When they complete a quiz, their name, email address, quiz, score, correct-answer count, rank, and completion time may also be sent. Passwords are never included in notifications. Players must acknowledge this before creating an account.

Signup and score notifications are sent only after the server's SMTP settings are configured. Signup emails contain only the player's name and email address. Set these environment variables in the same terminal before starting the server:

```powershell
$env:QUIZLY_SMTP_HOST = "smtp.example.com"
$env:QUIZLY_SMTP_PORT = "587"
$env:QUIZLY_SMTP_USER = "your-sender@example.com"
$env:QUIZLY_SMTP_PASSWORD = "your-provider-app-password"
$env:QUIZLY_SMTP_FROM = "your-sender@example.com"
python server.py
```

Port `587` uses STARTTLS; port `465` uses implicit TLS. Use an app password or SMTP credential from your email provider—not your normal mailbox password. Keep credentials out of source control and don't send them in chat. The notification recipient defaults to `israranone@gmail.com` and can be changed with `QUIZLY_ADMIN_EMAIL`. If email isn't configured or delivery fails, the quiz score is still saved and the result page says the notification wasn't sent.

## Configuration and API

- `python server.py --port 8080` — use another local port.
- `QUIZLY_DB_PATH` — store the SQLite database at a custom path.
- `QUIZLY_COOKIE_SECURE=1` — require secure session cookies when serving the site through HTTPS.
- `GET /api/health` — server health check.
- `POST /api/auth/signup`, `POST /api/auth/login`, `POST /api/auth/logout` — account sessions.
- `GET /api/me` — current account and personal score totals.
- `GET /api/scores` — public leaderboard scores.
- `POST /api/scores` — save a score for the signed-in account.

## Scope and security

This is a local-development backend, not a hosted production service. Email addresses are not verified, and password reset/account deletion are not implemented. Quiz answers and scoring still run in the browser, so determined users can forge scores despite basic server-side validation. Before making the service public, deploy behind HTTPS, set `QUIZLY_COOKIE_SECURE=1`, configure SMTP, and add email verification, account recovery, stronger abuse controls, and server-side answer verification.

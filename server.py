from __future__ import annotations

import argparse
import hashlib
import hmac
import json
import logging
import os
import re
import secrets
import sqlite3
import ssl
import smtplib
import threading
import time
from contextlib import closing
from datetime import datetime, timedelta, timezone
from email.message import EmailMessage
from functools import partial
from http.cookies import CookieError, SimpleCookie
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlsplit


BASE_DIR = Path(__file__).resolve().parent
DB_PATH = Path(os.environ.get("QUIZLY_DB_PATH", str(Path.home() / ".quizly" / "quizly.sqlite3")))
QUIZ_TOTALS = {
    "general": 5,
    "science": 5,
    "history": 5,
    "geography": 5,
    "technology": 5,
    "arts": 5,
}
QUIZ_NAMES = {
    "general": "General Knowledge",
    "science": "Science & Nature",
    "history": "History & Culture",
    "geography": "Geography",
    "technology": "Technology",
    "arts": "Arts & Literature",
}
MAX_REQUEST_BYTES = 4096
PASSWORD_ITERATIONS = 600_000
SESSION_LIFETIME = timedelta(days=14)
SESSION_COOKIE = "quizly_session"
ADMIN_EMAIL = os.environ.get("QUIZLY_ADMIN_EMAIL", "israranone@gmail.com")
COOKIE_SECURE = os.environ.get("QUIZLY_COOKIE_SECURE", "").lower() in {"1", "true", "yes"}
EMAIL_PATTERN = re.compile(
    r"[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@"
    r"[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?"
    r"(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+"
)
AUTH_FAILURES: dict[str, list[float]] = {}
AUTH_FAILURES_LOCK = threading.Lock()
AUTH_FAILURE_WINDOW = 15 * 60
AUTH_FAILURE_LIMIT = 8


def connect_database() -> sqlite3.Connection:
    connection = sqlite3.connect(DB_PATH, timeout=10)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    return connection


def initialize_database() -> None:
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    with closing(connect_database()) as connection:
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email TEXT NOT NULL UNIQUE COLLATE NOCASE,
                display_name TEXT NOT NULL CHECK(length(display_name) BETWEEN 1 AND 20),
                password_hash BLOB NOT NULL,
                password_salt BLOB NOT NULL,
                email_consent INTEGER NOT NULL CHECK(email_consent IN (0, 1)),
                created_at TEXT NOT NULL
            )
            """
        )
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS sessions (
                token_hash TEXT PRIMARY KEY,
                user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                expires_at TEXT NOT NULL,
                csrf_token TEXT NOT NULL
            )
            """
        )
        session_columns = {
            row["name"] for row in connection.execute("PRAGMA table_info(sessions)")
        }
        if "csrf_token" not in session_columns:
            connection.execute(
                "ALTER TABLE sessions ADD COLUMN csrf_token TEXT NOT NULL DEFAULT ''"
            )
            connection.execute("DELETE FROM sessions")
        connection.execute(
            "CREATE INDEX IF NOT EXISTS sessions_expiration ON sessions(expires_at)"
        )
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS scores (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL CHECK(length(name) BETWEEN 1 AND 20),
                category_id TEXT NOT NULL,
                score INTEGER NOT NULL CHECK(score >= 0),
                correct INTEGER NOT NULL,
                total INTEGER NOT NULL,
                created_at TEXT NOT NULL,
                user_id INTEGER REFERENCES users(id) ON DELETE SET NULL
            )
            """
        )
        score_columns = {
            row["name"] for row in connection.execute("PRAGMA table_info(scores)")
        }
        if "user_id" not in score_columns:
            connection.execute(
                "ALTER TABLE scores ADD COLUMN user_id INTEGER REFERENCES users(id) ON DELETE SET NULL"
            )
        connection.execute(
            "CREATE INDEX IF NOT EXISTS scores_ranking "
            "ON scores(category_id, score DESC, created_at ASC, id ASC)"
        )
        connection.execute(
            "CREATE INDEX IF NOT EXISTS scores_by_user ON scores(user_id, score DESC)"
        )
        connection.commit()


def score_record(row: sqlite3.Row) -> dict[str, object]:
    return {
        "id": row["id"],
        "name": row["name"],
        "categoryId": row["category_id"],
        "score": row["score"],
        "correct": row["correct"],
        "total": row["total"],
        "date": row["created_at"],
    }


def password_digest(password: str, salt: bytes) -> bytes:
    return hashlib.pbkdf2_hmac(
        "sha256", password.encode("utf-8"), salt, PASSWORD_ITERATIONS
    )


def valid_email(value: object) -> bool:
    return (
        isinstance(value, str)
        and len(value) <= 254
        and EMAIL_PATTERN.fullmatch(value) is not None
    )


def clean_display_name(value: object) -> str | None:
    if not isinstance(value, str):
        return None
    name = value.strip()
    if not 1 <= len(name) <= 20 or any(ord(char) < 32 or ord(char) == 127 for char in name):
        return None
    return name


def public_user(row: sqlite3.Row) -> dict[str, object]:
    return {"id": row["id"], "name": row["display_name"], "email": row["email"]}


def empty_stats() -> dict[str, int]:
    return {"totalPoints": 0, "bestScore": 0, "quizzesPlayed": 0}


def get_user_stats(user_id: int) -> dict[str, int]:
    with closing(connect_database()) as connection:
        row = connection.execute(
            """
            SELECT COALESCE(SUM(score), 0) AS total_points,
                   COALESCE(MAX(score), 0) AS best_score,
                   COUNT(*) AS quizzes_played
            FROM scores WHERE user_id = ?
            """,
            (user_id,),
        ).fetchone()
    return {
        "totalPoints": row["total_points"],
        "bestScore": row["best_score"],
        "quizzesPlayed": row["quizzes_played"],
    }


def hash_session_token(token: str) -> str:
    return hashlib.sha256(token.encode("ascii")).hexdigest()


def cookie_header(token: str | None, *, max_age: int) -> str:
    cookies = SimpleCookie()
    cookies[SESSION_COOKIE] = token or ""
    cookie = cookies[SESSION_COOKIE]
    cookie["path"] = "/"
    cookie["httponly"] = True
    cookie["samesite"] = "Strict"
    cookie["max-age"] = str(max_age)
    if COOKIE_SECURE:
        cookie["secure"] = True
    return cookie.OutputString()


def smtp_is_configured() -> bool:
    return all(
        os.environ.get(key)
        for key in ("QUIZLY_SMTP_HOST", "QUIZLY_SMTP_USER", "QUIZLY_SMTP_PASSWORD", "QUIZLY_SMTP_FROM")
    )


def send_notification_email(message: EmailMessage, notification_type: str) -> bool:
    if not smtp_is_configured():
        logging.warning("%s email not sent because SMTP is not configured.", notification_type.capitalize())
        return False

    host = os.environ["QUIZLY_SMTP_HOST"]
    username = os.environ["QUIZLY_SMTP_USER"]
    password = os.environ["QUIZLY_SMTP_PASSWORD"]
    sender = os.environ["QUIZLY_SMTP_FROM"]
    try:
        port = int(os.environ.get("QUIZLY_SMTP_PORT", "587"))
        if not 1 <= port <= 65535 or not valid_email(sender):
            raise ValueError("Invalid SMTP port or sender address.")
        message["From"] = sender
        message["To"] = ADMIN_EMAIL
        timeout = 10
        if port == 465:
            with smtplib.SMTP_SSL(host, port, timeout=timeout, context=ssl.create_default_context()) as server:
                server.login(username, password)
                server.send_message(message)
        else:
            with smtplib.SMTP(host, port, timeout=timeout) as server:
                server.ehlo()
                server.starttls(context=ssl.create_default_context())
                server.ehlo()
                server.login(username, password)
                server.send_message(message)
        return True
    except (OSError, smtplib.SMTPException, ValueError):
        logging.exception("Could not send %s notification email.", notification_type)
        return False


def send_signup_email(name: str, email: str) -> bool:
    message = EmailMessage()
    message["Subject"] = "New Quizly account signup"
    message.set_content(f"A new Quizly account was created.\n\nName: {name}\nEmail: {email}")
    return send_notification_email(message, "signup")


def send_score_email(user: sqlite3.Row, score: dict[str, object], rank: int) -> bool:
    message = EmailMessage()
    message["Subject"] = f"Quizly result: {score['name']} scored {score['score']} points"
    message.set_content(
        "\n".join(
            [
                "A player completed a Quizly quiz.",
                "",
                f"Player: {score['name']}",
                f"Account email: {user['email']}",
                f"Quiz: {score['categoryId']}",
                f"Score: {score['score']} points",
                f"Correct answers: {score['correct']} / {score['total']}",
                f"Leaderboard rank for this quiz: #{rank}",
                f"Completed at (UTC): {score['date']}",
            ]
        )
    )
    return send_notification_email(message, "score")


def auth_rate_limit_remaining(address: str) -> int:
    now = time.monotonic()
    with AUTH_FAILURES_LOCK:
        recent = [item for item in AUTH_FAILURES.get(address, []) if now - item < AUTH_FAILURE_WINDOW]
        AUTH_FAILURES[address] = recent
        if len(recent) < AUTH_FAILURE_LIMIT:
            return 0
        return max(1, int(AUTH_FAILURE_WINDOW - (now - recent[0])))


def record_auth_failure(address: str) -> None:
    with AUTH_FAILURES_LOCK:
        AUTH_FAILURES.setdefault(address, []).append(time.monotonic())


def clear_auth_failures(address: str) -> None:
    with AUTH_FAILURES_LOCK:
        AUTH_FAILURES.pop(address, None)


class QuizRequestHandler(SimpleHTTPRequestHandler):
    def end_headers(self) -> None:
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        super().end_headers()

    def send_json(
        self, status: int, payload: object, *, headers: dict[str, str] | None = None
    ) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        for key, value in (headers or {}).items():
            self.send_header(key, value)
        self.end_headers()
        self.wfile.write(body)

    def read_json_body(self) -> dict[str, object] | None:
        if self.headers.get_content_type() != "application/json":
            self.send_json(415, {"error": "Send the request as JSON."})
            return None
        try:
            body_length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            self.send_json(400, {"error": "Invalid request length."})
            return None
        if body_length <= 0:
            self.send_json(400, {"error": "A JSON request body is required."})
            return None
        if body_length > MAX_REQUEST_BYTES:
            self.send_json(413, {"error": "Request is too large."})
            return None
        try:
            data = json.loads(self.rfile.read(body_length).decode("utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError):
            self.send_json(400, {"error": "Request body must be valid JSON."})
            return None
        if not isinstance(data, dict):
            self.send_json(400, {"error": "Request body must be a JSON object."})
            return None
        return data

    def request_origin_is_valid(self) -> bool:
        origin = self.headers.get("Origin")
        host = self.headers.get("Host", "").lower()
        if not origin or not host:
            return False
        parsed = urlsplit(origin)
        return parsed.scheme in {"http", "https"} and parsed.netloc.lower() == host

    def authenticated_user(self) -> sqlite3.Row | None:
        try:
            cookies = SimpleCookie(self.headers.get("Cookie", ""))
            token = cookies.get(SESSION_COOKIE)
        except CookieError:
            return None
        if token is None or not token.value:
            return None
        now = datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")
        try:
            with closing(connect_database()) as connection:
                return connection.execute(
                    """
                    SELECT users.id, users.email, users.display_name,
                           users.email_consent, sessions.csrf_token
                    FROM sessions
                    JOIN users ON users.id = sessions.user_id
                    WHERE sessions.token_hash = ? AND sessions.expires_at > ?
                    """,
                    (hash_session_token(token.value), now),
                ).fetchone()
        except sqlite3.Error:
            logging.exception("Could not verify the account session.")
            return None

    def start_session(self, user_id: int) -> tuple[str, str]:
        token = secrets.token_urlsafe(32)
        csrf_token = secrets.token_urlsafe(32)
        now = datetime.now(timezone.utc)
        expires_at = (now + SESSION_LIFETIME).isoformat(timespec="seconds").replace("+00:00", "Z")
        with closing(connect_database()) as connection:
            with connection:
                connection.execute(
                    "DELETE FROM sessions WHERE expires_at <= ?",
                    (now.isoformat(timespec="seconds").replace("+00:00", "Z"),),
                )
                connection.execute(
                    """
                    INSERT INTO sessions (token_hash, user_id, expires_at, csrf_token)
                    VALUES (?, ?, ?, ?)
                    """,
                    (hash_session_token(token), user_id, expires_at, csrf_token),
                )
        return token, csrf_token

    def handle_signup(self) -> None:
        data = self.read_json_body()
        if data is None:
            return
        name = clean_display_name(data.get("name"))
        email = data.get("email")
        password = data.get("password")
        if name is None:
            self.send_json(400, {"error": "Display name must be 1 to 20 characters."})
            return
        if not valid_email(email):
            self.send_json(400, {"error": "Enter a valid email address."})
            return
        if not isinstance(password, str) or not 12 <= len(password) <= 128:
            self.send_json(400, {"error": "Password must be 12 to 128 characters."})
            return
        if data.get("emailConsent") is not True:
            self.send_json(400, {"error": "Confirm the email and quiz result sharing notice to sign up."})
            return

        salt = secrets.token_bytes(16)
        created_at = datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")
        try:
            with closing(connect_database()) as connection:
                with connection:
                    cursor = connection.execute(
                        """
                        INSERT INTO users
                            (email, display_name, password_hash, password_salt, email_consent, created_at)
                        VALUES (?, ?, ?, ?, 1, ?)
                        """,
                        (email.strip().lower(), name, password_digest(password, salt), salt, created_at),
                    )
                    user_id = cursor.lastrowid
            token, csrf_token = self.start_session(user_id)
            send_signup_email(name, email.strip().lower())
            self.send_json(
                201,
                {
                    "user": {"id": user_id, "name": name, "email": email.strip().lower()},
                    "stats": empty_stats(),
                    "csrfToken": csrf_token,
                },
                headers={"Set-Cookie": cookie_header(token, max_age=int(SESSION_LIFETIME.total_seconds()))},
            )
        except sqlite3.IntegrityError:
            self.send_json(409, {"error": "Unable to create account. If you already signed up, please sign in."})
        except sqlite3.Error:
            logging.exception("Could not create an account.")
            self.send_json(500, {"error": "Account creation failed. Please try again."})

    def handle_login(self) -> None:
        address = self.client_address[0]
        wait_seconds = auth_rate_limit_remaining(address)
        if wait_seconds:
            self.send_json(
                429,
                {"error": "Too many sign-in attempts. Please wait before trying again."},
                headers={"Retry-After": str(wait_seconds)},
            )
            return
        data = self.read_json_body()
        if data is None:
            return
        email = data.get("email")
        password = data.get("password")
        if not valid_email(email) or not isinstance(password, str) or len(password) > 128:
            record_auth_failure(address)
            self.send_json(401, {"error": "Invalid email or password."})
            return
        try:
            with closing(connect_database()) as connection:
                user = connection.execute(
                    """
                    SELECT id, email, display_name, password_hash, password_salt, email_consent
                    FROM users WHERE email = ? COLLATE NOCASE
                    """,
                    (email.strip().lower(),),
                ).fetchone()
            salt = user["password_salt"] if user else b"quizly-dummy-salt"
            actual_hash = password_digest(password, salt)
            valid_password = user is not None and hmac.compare_digest(
                actual_hash, user["password_hash"]
            )
            if not valid_password:
                record_auth_failure(address)
                self.send_json(401, {"error": "Invalid email or password."})
                return
            clear_auth_failures(address)
            token, csrf_token = self.start_session(user["id"])
            stats = get_user_stats(user["id"])
            self.send_json(
                200,
                {"user": public_user(user), "stats": stats, "csrfToken": csrf_token},
                headers={"Set-Cookie": cookie_header(token, max_age=int(SESSION_LIFETIME.total_seconds()))},
            )
        except sqlite3.Error:
            logging.exception("Could not sign in.")
            self.send_json(500, {"error": "Sign in failed. Please try again."})

    def handle_logout(self) -> None:
        try:
            cookies = SimpleCookie(self.headers.get("Cookie", ""))
            token = cookies.get(SESSION_COOKIE)
            if token is not None and token.value:
                with closing(connect_database()) as connection:
                    with connection:
                        connection.execute(
                            "DELETE FROM sessions WHERE token_hash = ?",
                            (hash_session_token(token.value),),
                        )
            self.send_json(
                200,
                {"ok": True},
                headers={"Set-Cookie": cookie_header(None, max_age=0)},
            )
        except CookieError:
            self.send_json(400, {"error": "Invalid session cookie."})
        except sqlite3.Error:
            logging.exception("Could not end the account session.")
            self.send_json(500, {"error": "Could not sign out. Please try again."})

    def do_GET(self) -> None:
        request = urlsplit(self.path)
        if request.path == "/api/health":
            self.send_json(200, {"ok": True})
            return
        if request.path == "/api/me":
            user = self.authenticated_user()
            if user is None:
                self.send_json(
                    200,
                    {
                        "user": None,
                        "stats": empty_stats(),
                        "csrfToken": "",
                    },
                )
                return
            try:
                self.send_json(
                    200,
                    {
                        "user": public_user(user),
                        "stats": get_user_stats(user["id"]),
                        "csrfToken": user["csrf_token"],
                    },
                )
            except sqlite3.Error:
                logging.exception("Could not read account statistics.")
                self.send_json(500, {"error": "Account information is unavailable."})
            return
        if request.path != "/api/scores":
            super().do_GET()
            return

        category_id = parse_qs(request.query).get("category", ["all"])[0]
        if category_id != "all" and category_id not in QUIZ_TOTALS:
            self.send_json(400, {"error": "Unknown quiz category."})
            return

        try:
            with closing(connect_database()) as connection:
                if category_id == "all":
                    rows = connection.execute(
                        """
                        SELECT id, name, category_id, score, correct, total, created_at
                        FROM scores
                        ORDER BY score DESC, created_at ASC, id ASC
                        """
                    ).fetchall()
                else:
                    rows = connection.execute(
                        """
                        SELECT id, name, category_id, score, correct, total, created_at
                        FROM scores
                        WHERE category_id = ?
                        ORDER BY score DESC, created_at ASC, id ASC
                        """,
                        (category_id,),
                    ).fetchall()
            self.send_json(200, [score_record(row) for row in rows])
        except sqlite3.Error:
            logging.exception("Could not read quiz scores.")
            self.send_json(500, {"error": "The score database is unavailable."})

    def do_POST(self) -> None:
        path = urlsplit(self.path).path
        if path not in {"/api/auth/signup", "/api/auth/login", "/api/auth/logout", "/api/scores"}:
            self.send_json(404, {"error": "API endpoint not found."})
            return
        if not self.request_origin_is_valid():
            self.send_json(403, {"error": "Request origin was not accepted."})
            return
        if path == "/api/auth/signup":
            self.handle_signup()
            return
        if path == "/api/auth/login":
            self.handle_login()
            return
        if path == "/api/auth/logout":
            user = self.authenticated_user()
            if user is None:
                self.send_json(401, {"error": "Sign in before signing out."})
                return
            supplied_csrf = self.headers.get("X-CSRF-Token", "")
            if not supplied_csrf or not hmac.compare_digest(user["csrf_token"], supplied_csrf):
                self.send_json(403, {"error": "Security token is missing or invalid. Refresh and try again."})
                return
            self.handle_logout()
            return

        user = self.authenticated_user()
        if user is None:
            self.send_json(401, {"error": "Sign in before saving a quiz score."})
            return
        supplied_csrf = self.headers.get("X-CSRF-Token", "")
        if not supplied_csrf or not hmac.compare_digest(user["csrf_token"], supplied_csrf):
            self.send_json(403, {"error": "Security token is missing or invalid. Refresh and try again."})
            return
        data = self.read_json_body()
        if data is None:
            return

        category_id = data.get("categoryId")
        score = data.get("score")
        correct = data.get("correct")
        total = data.get("total")

        if not isinstance(category_id, str) or category_id not in QUIZ_TOTALS:
            self.send_json(400, {"error": "Unknown quiz category."})
            return
        if type(correct) is not int or type(total) is not int or total != QUIZ_TOTALS[category_id]:
            self.send_json(400, {"error": "Question totals are invalid for this quiz."})
            return
        if not 0 <= correct <= total:
            self.send_json(400, {"error": "Correct answer count is invalid."})
            return
        if type(score) is not int or score % 5 != 0 or not correct * 100 <= score <= correct * 200:
            self.send_json(400, {"error": "Score is outside the allowed range."})
            return

        name = user["display_name"]
        created_at = datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")
        try:
            with closing(connect_database()) as connection:
                with connection:
                    cursor = connection.execute(
                        """
                        INSERT INTO scores (name, category_id, score, correct, total, created_at, user_id)
                        VALUES (?, ?, ?, ?, ?, ?, ?)
                        """,
                        (name, category_id, score, correct, total, created_at, user["id"]),
                    )
                    score_id = cursor.lastrowid
                    row = connection.execute(
                        """
                        SELECT id, name, category_id, score, correct, total, created_at
                        FROM scores WHERE id = ?
                        """,
                        (score_id,),
                    ).fetchone()
                    rank = connection.execute(
                        """
                        SELECT COUNT(*) + 1
                        FROM scores
                        WHERE category_id = ?
                          AND (
                            score > ?
                            OR (score = ? AND (created_at < ? OR (created_at = ? AND id < ?)))
                          )
                        """,
                        (category_id, score, score, created_at, created_at, score_id),
                    ).fetchone()[0]
            result = score_record(row)
            result["rank"] = rank
            email_sent = bool(user["email_consent"]) and send_score_email(
                user,
                {**result, "categoryId": QUIZ_NAMES[category_id]},
                rank,
            )
            result["emailSent"] = email_sent
            self.send_json(201, result)
        except sqlite3.Error:
            logging.exception("Could not save quiz score.")
            self.send_json(500, {"error": "The score could not be saved."})


def main() -> None:
    parser = argparse.ArgumentParser(description="Run the Quizly app and SQLite score API.")
    parser.add_argument("--host", default="127.0.0.1", help="Interface to bind (default: localhost only)")
    parser.add_argument("--port", type=int, default=8000, help="HTTP port (default: 8000)")
    args = parser.parse_args()

    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
    initialize_database()
    handler = partial(QuizRequestHandler, directory=str(BASE_DIR))
    server = ThreadingHTTPServer((args.host, args.port), handler)
    print(f"Quizly is running at http://{args.host}:{args.port}")
    print(f"Scores are stored in {DB_PATH}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopping Quizly server.")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()

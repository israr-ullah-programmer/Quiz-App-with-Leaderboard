import json
import sqlite3
import sys
import tempfile
import threading
import unittest
from contextlib import closing
from http.server import ThreadingHTTPServer
from pathlib import Path
from unittest.mock import MagicMock, Mock, patch
from urllib.error import HTTPError
from urllib.request import Request, urlopen

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import server


class AccountApiTests(unittest.TestCase):
    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        self.db_path_patch = patch.object(server, "DB_PATH", Path(self.temp_dir.name) / "quiz.sqlite3")
        self.db_path_patch.start()
        self.iterations_patch = patch.object(server, "PASSWORD_ITERATIONS", 1000)
        self.iterations_patch.start()
        server.initialize_database()
        self.httpd = ThreadingHTTPServer(("127.0.0.1", 0), server.QuizRequestHandler)
        self.httpd_thread = threading.Thread(target=self.httpd.serve_forever, daemon=True)
        self.httpd_thread.start()
        self.origin = f"http://127.0.0.1:{self.httpd.server_port}"
        self.cookie = ""
        self.set_cookie = ""
        self.csrf_token = ""
    def tearDown(self):
        self.httpd.shutdown()
        self.httpd.server_close()
        self.httpd_thread.join(timeout=5)
        self.iterations_patch.stop()
        self.db_path_patch.stop()
        self.temp_dir.cleanup()

    def request_json(self, path, *, method="GET", body=None, authenticated=False, csrf=True):
        headers = {"Origin": self.origin}
        data = None
        if body is not None:
            data = json.dumps(body).encode("utf-8")
            headers["Content-Type"] = "application/json"
        if authenticated and self.cookie:
            headers["Cookie"] = self.cookie
        if authenticated and csrf and self.csrf_token:
            headers["X-CSRF-Token"] = self.csrf_token
        request = Request(f"{self.origin}{path}", data=data, headers=headers, method=method)
        try:
            with urlopen(request, timeout=5) as response:
                payload = json.loads(response.read())
                if "Set-Cookie" in response.headers:
                    self.set_cookie = response.headers["Set-Cookie"]
                    self.cookie = self.set_cookie.split(";", 1)[0]
                if payload.get("csrfToken"):
                    self.csrf_token = payload["csrfToken"]
                return response.status, payload
        except HTTPError as error:
            try:
                return error.code, json.loads(error.read())
            finally:
                error.close()

    def signup(self):
        return self.request_json(
            "/api/auth/signup",
            method="POST",
            body={
                "name": "Élodie",
                "email": "elodie@example.com",
                "password": "correct horse battery",
                "emailConsent": True,
            },
        )

    def test_account_signup_login_and_score_requires_csrf(self):
        status, _ = self.request_json(
            "/api/auth/signup",
            method="POST",
            body={
                "name": "Player",
                "email": "player@example.com",
                "password": "correct horse battery",
                "emailConsent": False,
            },
        )
        self.assertEqual(status, 400)

        with patch.object(server, "send_signup_email", return_value=True) as signup_email:
            status, created = self.signup()
        self.assertEqual(status, 201)
        self.assertEqual(created["user"]["name"], "Élodie")
        self.assertIn("HttpOnly", self.set_cookie)
        self.assertTrue(created["csrfToken"])
        signup_email.assert_called_once_with("Élodie", "elodie@example.com")

        status, _ = self.request_json(
            "/api/scores",
            method="POST",
            body={"categoryId": "general", "score": 1000, "correct": 5, "total": 5},
            authenticated=True,
            csrf=False,
        )
        self.assertEqual(status, 403)

        email_patch = patch.object(server, "send_score_email", return_value=True)
        self.send_email = email_patch.start()
        self.addCleanup(email_patch.stop)
        status, score = self.request_json(
            "/api/scores",
            method="POST",
            body={
                "name": "Forged display name",
                "categoryId": "general",
                "score": 1000,
                "correct": 5,
                "total": 5,
            },
            authenticated=True,
        )
        self.assertEqual(status, 201)
        self.assertEqual(score["name"], "Élodie")
        self.assertTrue(score["emailSent"])
        self.send_email.assert_called_once()

        status, account = self.request_json("/api/me", authenticated=True)
        self.assertEqual(status, 200)
        self.assertEqual(account["stats"]["totalPoints"], 1000)
        self.assertEqual(account["stats"]["quizzesPlayed"], 1)

        status, _ = self.request_json(
            "/api/auth/logout",
            method="POST",
            body={},
            authenticated=True,
            csrf=False,
        )
        self.assertEqual(status, 403)
        status, _ = self.request_json(
            "/api/auth/logout",
            method="POST",
            body={},
            authenticated=True,
        )
        self.assertEqual(status, 200)
        self.cookie = ""
        status, _ = self.request_json(
            "/api/auth/login",
            method="POST",
            body={"email": "ELODIE@example.com", "password": "correct horse battery"},
        )
        self.assertEqual(status, 200)
        self.assertEqual(self.request_json("/api/me", authenticated=True)[0], 200)

    def test_score_email_uses_configured_smtp(self):
        smtp_context = MagicMock()
        smtp_context.__enter__.return_value = smtp_context
        smtp_client = smtp_context
        smtp = Mock(return_value=smtp_context)
        environment = {
            "QUIZLY_SMTP_HOST": "smtp.example.com",
            "QUIZLY_SMTP_PORT": "587",
            "QUIZLY_SMTP_USER": "sender@example.com",
            "QUIZLY_SMTP_PASSWORD": "provider-token",
            "QUIZLY_SMTP_FROM": "sender@example.com",
        }
        with patch.dict("os.environ", environment), patch.object(server.smtplib, "SMTP", smtp):
            sent = server.send_score_email(
                {"email": "elodie@example.com"},
                {
                    "name": "Élodie",
                    "categoryId": "General Knowledge",
                    "score": 875,
                    "correct": 5,
                    "total": 5,
                    "date": "2026-12-03T00:00:00Z",
                },
                1,
            )
        self.assertTrue(sent)
        smtp_client.starttls.assert_called_once()
        message = smtp_client.send_message.call_args.args[0]
        self.assertIn("israranone@gmail.com", message["To"])
        self.assertIn("elodie@example.com", message.get_content())
        self.assertIn("875 points", message.get_content())

    def test_signup_email_contains_only_name_and_email(self):
        smtp_context = MagicMock()
        smtp_context.__enter__.return_value = smtp_context
        smtp = Mock(return_value=smtp_context)
        environment = {
            "QUIZLY_SMTP_HOST": "smtp.example.com",
            "QUIZLY_SMTP_PORT": "587",
            "QUIZLY_SMTP_USER": "sender@example.com",
            "QUIZLY_SMTP_PASSWORD": "provider-token",
            "QUIZLY_SMTP_FROM": "sender@example.com",
        }
        with patch.dict("os.environ", environment), patch.object(server.smtplib, "SMTP", smtp):
            sent = server.send_signup_email("Élodie", "elodie@example.com")

        self.assertTrue(sent)
        message = smtp_context.send_message.call_args.args[0]
        self.assertEqual(message["To"], "israranone@gmail.com")
        self.assertEqual(
            message.get_content(),
            "A new Quizly account was created.\n\nName: Élodie\nEmail: elodie@example.com\n",
        )
        self.assertNotIn("password", message.get_content().lower())

    def test_existing_score_database_migrates_without_losing_scores(self):
        legacy_path = Path(self.temp_dir.name) / "legacy.sqlite3"
        with closing(sqlite3.connect(legacy_path)) as connection:
            connection.execute(
                """
                CREATE TABLE scores (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    name TEXT NOT NULL,
                    category_id TEXT NOT NULL,
                    score INTEGER NOT NULL,
                    correct INTEGER NOT NULL,
                    total INTEGER NOT NULL,
                    created_at TEXT NOT NULL
                )
                """
            )
            connection.execute(
                """
                INSERT INTO scores (name, category_id, score, correct, total, created_at)
                VALUES ('Old Player', 'general', 500, 5, 5, '2026-01-01T00:00:00Z')
                """
            )
            connection.commit()
        with patch.object(server, "DB_PATH", legacy_path):
            server.initialize_database()
            with closing(sqlite3.connect(legacy_path)) as connection:
                row = connection.execute(
                    "SELECT name, score, user_id FROM scores"
                ).fetchone()
        self.assertEqual(row, ("Old Player", 500, None))


if __name__ == "__main__":
    unittest.main()

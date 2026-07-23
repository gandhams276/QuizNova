import unittest
import json
import os

# Set DATABASE_URL to in-memory SQLite to prevent modifying development databases
os.environ["DATABASE_URL"] = "sqlite:///:memory:"

# Add the backend folder to python path so it can be run from the root
import sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app import app
from db_engine import DBEngine

class TestAuthAPI(unittest.TestCase):
    def setUp(self):
        # Configure application for testing
        self.app = app.test_client()
        self.app.testing = True
        
        # Initialize singleton database engine
        self.db = DBEngine()
        
    def tearDown(self):
        # Clean up database records after each test
        session = self.db.get_session()
        # In-memory SQLite tables are wiped when session is cleared, 
        # but let's delete records to ensure isolation
        session.execute("DELETE FROM user_credential")
        session.execute("DELETE FROM user")
        session.commit()
        session.close()

    def test_signup_success(self):
        payload = {
            "username": "tester",
            "email": "tester@example.com",
            "password": "SuperSecretPassword123",
            "role": "student"
        }
        response = self.app.post('/api/auth/signup', 
                                 data=json.dumps(payload), 
                                 content_type='application/json')
        self.assertEqual(response.status_code, 201)
        data = json.loads(response.data)
        self.assertIn("token", data)
        self.assertEqual(data["user"]["username"], "tester")
        self.assertEqual(data["user"]["email"], "tester@example.com")
        self.assertEqual(data["user"]["role"], "student")

    def test_signup_missing_fields(self):
        payload = {
            "username": "tester",
            "email": ""
        }
        response = self.app.post('/api/auth/signup', 
                                 data=json.dumps(payload), 
                                 content_type='application/json')
        self.assertEqual(response.status_code, 400)
        data = json.loads(response.data)
        self.assertIn("message", data)

    def test_login_flow(self):
        # 1. Sign up first
        signup_payload = {
            "username": "loginuser",
            "email": "login@example.com",
            "password": "Password123!",
            "role": "teacher"
        }
        self.app.post('/api/auth/signup', 
                      data=json.dumps(signup_payload), 
                      content_type='application/json')

        # 2. Test successful login
        login_payload = {
            "email": "login@example.com",
            "password": "Password123!"
        }
        response = self.app.post('/api/auth/login', 
                                 data=json.dumps(login_payload), 
                                 content_type='application/json')
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data)
        self.assertIn("token", data)
        self.assertEqual(data["user"]["role"], "teacher")

        # 3. Test failed login
        wrong_payload = {
            "email": "login@example.com",
            "password": "WrongPassword!"
        }
        response_wrong = self.app.post('/api/auth/login', 
                                       data=json.dumps(wrong_payload), 
                                       content_type='application/json')
        self.assertEqual(response_wrong.status_code, 401)

if __name__ == '__main__':
    unittest.main()

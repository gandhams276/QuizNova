# user_dao.py
import datetime
import bcrypt
from db_engine import DBEngine
from db_model import User, UserCredential

class UserDAO(object):
    def __init__(self):
        self.db = DBEngine()

    def get_user_by_email(self, email):
        """Fetches a user profile by email address."""
        session = self.db.get_session()
        try:
            return session.query(User).filter(User.email == email).first()
        finally:
            session.close()

    def get_user_by_id(self, user_id):
        """Fetches a user profile by ID."""
        session = self.db.get_session()
        try:
            return session.query(User).filter(User.id == user_id).first()
        finally:
            session.close()

    def create_user(self, username, email, password, role='student'):
        """Creates a new user and credential in the database. Returns user object on success."""
        session = self.db.get_session()
        try:
            # Duplicate check
            existing = session.query(User).filter(User.email == email).first()
            if existing:
                raise ValueError("Email address already registered.")

            # Create user
            user = User(username=username, email=email, role=role)
            session.add(user)
            session.flush() # populate ID

            # Encrypt password
            salt = bcrypt.gensalt()
            hashed = bcrypt.hashpw(password.encode('utf-8'), salt).decode('utf-8')

            credential = UserCredential(user_id=user.id, password_hash=hashed)
            session.add(credential)
            session.commit()
            
            return {
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'role': user.role
            }
        except:
            session.rollback()
            raise
        finally:
            session.close()

    def verify_user(self, email, password):
        """Verifies email and password credentials. Returns user dictionary if valid, else None."""
        session = self.db.get_session()
        try:
            user = session.query(User).filter(User.email == email).first()
            if not user:
                return None

            credential = session.query(UserCredential).filter(UserCredential.user_id == user.id).first()
            if not credential:
                return None

            if bcrypt.checkpw(password.encode('utf-8'), credential.password_hash.encode('utf-8')):
                return {
                    'id': user.id,
                    'username': user.username,
                    'email': user.email,
                    'role': user.role
                }
            return None
        finally:
            session.close()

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

    def delete_user(self, user_id):
        """Permanently deletes a user from the database by ID. Cascades to credentials, quizzes, submissions."""
        session = self.db.get_session()
        try:
            user = session.query(User).filter(User.id == user_id).first()
            if not user:
                raise ValueError("User not found.")
            session.delete(user)
            session.commit()
            return True
        except:
            session.rollback()
            raise
        finally:
            session.close()

    def change_password(self, user_id, current_password, new_password):
        """Changes password for a user. Verifies current password first."""
        session = self.db.get_session()
        try:
            credential = session.query(UserCredential).filter(UserCredential.user_id == user_id).first()
            if not credential:
                raise ValueError("Credential record not found.")

            if not bcrypt.checkpw(current_password.encode('utf-8'), credential.password_hash.encode('utf-8')):
                raise ValueError("Current password is incorrect.")

            salt = bcrypt.gensalt()
            hashed = bcrypt.hashpw(new_password.encode('utf-8'), salt).decode('utf-8')
            credential.password_hash = hashed
            session.commit()
            return True
        except:
            session.rollback()
            raise
        finally:
            session.close()

    def reset_password_by_email(self, email, new_password):
        """Resets the password directly using the user's email address."""
        session = self.db.get_session()
        try:
            user = session.query(User).filter(User.email == email).first()
            if not user:
                raise ValueError("No account registered with this email address.")

            credential = session.query(UserCredential).filter(UserCredential.user_id == user.id).first()
            if not credential:
                raise ValueError("Credential profile not found.")

            salt = bcrypt.gensalt()
            hashed = bcrypt.hashpw(new_password.encode('utf-8'), salt).decode('utf-8')
            credential.password_hash = hashed
            session.commit()
            return True
        except:
            session.rollback()
            raise
        finally:
            session.close()


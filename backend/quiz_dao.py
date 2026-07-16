# quiz_dao.py
import json
import datetime
from db_engine import DBEngine
from db_model import Quiz, Submission, User

class QuizDAO(object):
    def __init__(self):
        self.db = DBEngine()

    def create_quiz(self, code, title, subject, description, difficulty, questions, creator_id):
        """Creates a new quiz record in the database."""
        session = self.db.get_session()
        try:
            new_quiz = Quiz(
                code=code,
                title=title,
                subject=subject,
                description=description,
                difficulty=difficulty,
                questions_json=json.dumps(questions),
                creator_id=creator_id
            )
            session.add(new_quiz)
            session.commit()
            
            return {
                'code': new_quiz.code,
                'title': new_quiz.title,
                'subject': new_quiz.subject,
                'description': new_quiz.description,
                'difficulty': new_quiz.difficulty,
                'date': new_quiz.created_at.strftime('%Y-%m-%d'),
                'questions': questions
            }
        except:
            session.rollback()
            raise
        finally:
            session.close()

    def get_user_quizzes(self, creator_id):
        """Gets all quizzes created by a specific user."""
        session = self.db.get_session()
        try:
            quizzes = session.query(Quiz).filter(Quiz.creator_id == creator_id).order_by(Quiz.created_at.desc()).all()
            result = []
            for q in quizzes:
                result.append({
                    'code': q.code,
                    'title': q.title,
                    'subject': q.subject,
                    'description': q.description,
                    'difficulty': q.difficulty,
                    'date': q.created_at.strftime('%Y-%m-%d'),
                    'questions': json.loads(q.questions_json)
                })
            return result
        finally:
            session.close()

    def get_quiz_by_code(self, code):
        """Fetches quiz details by 6-character access code."""
        session = self.db.get_session()
        try:
            quiz = session.query(Quiz).filter(Quiz.code == code).first()
            if not quiz:
                return None
            
            creator = session.query(User).filter(User.id == quiz.creator_id).first()
            creator_name = creator.username if creator else 'Unknown'

            return {
                'code': quiz.code,
                'title': quiz.title,
                'subject': quiz.subject,
                'description': quiz.description,
                'difficulty': quiz.difficulty,
                'date': quiz.created_at.strftime('%Y-%m-%d'),
                'creator': creator_name,
                'questions': json.loads(quiz.questions_json)
            }
        finally:
            session.close()

    def delete_quiz(self, code, creator_id):
        """Deletes a quiz if the request is made by the owner creator."""
        session = self.db.get_session()
        try:
            quiz = session.query(Quiz).filter(Quiz.code == code).first()
            if not quiz:
                return False, "Quiz code not found."
            
            if quiz.creator_id != creator_id:
                return False, "Only the creator of this quiz can delete it."

            session.delete(quiz)
            session.commit()
            return True, "Quiz deleted successfully."
        except Exception as e:
            session.rollback()
            return False, f"Server error: {str(e)}"
        finally:
            session.close()

    def save_submission(self, quiz_code, student_name, score, duration_seconds, results):
        """Registers a new student submission in the database."""
        session = self.db.get_session()
        try:
            quiz = session.query(Quiz).filter(Quiz.code == quiz_code).first()
            if not quiz:
                raise ValueError("Invalid quiz reference code.")

            new_sub = Submission(
                quiz_code=quiz.code,
                student_name=student_name,
                score=int(score),
                duration_seconds=int(duration_seconds),
                answers_json=json.dumps(results),
                date=datetime.datetime.now().strftime('%m/%d/%Y %I:%M %p')
            )
            session.add(new_sub)
            session.commit()
            return True
        except:
            session.rollback()
            raise
        finally:
            session.close()

    def get_quiz_submissions(self, quiz_code, creator_id):
        """Fetches submissions for a specific quiz code, ensuring the caller is the owner."""
        session = self.db.get_session()
        try:
            quiz = session.query(Quiz).filter(Quiz.code == quiz_code).first()
            if not quiz:
                raise ValueError("Quiz not found.")
            
            if quiz.creator_id != creator_id:
                raise PermissionError("Access denied: You are not the creator of this quiz.")

            subs = session.query(Submission).filter(Submission.quiz_code == quiz_code).order_by(Submission.created_at.desc()).all()
            
            result = []
            for s in subs:
                result.append({
                    'studentName': s.student_name,
                    'score': s.score,
                    'timeSpent': s.duration_seconds,
                    'date': s.date,
                    'results': json.loads(s.answers_json)
                })
            return result
        finally:
            session.close()
            
    def code_exists(self, code):
        """Helper to verify if a quiz code already exists in DB."""
        session = self.db.get_session()
        try:
            return session.query(Quiz).filter(Quiz.code == code).first() is not None
        finally:
            session.close()

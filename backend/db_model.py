# db_model.py
import datetime
from sqlalchemy import Column, Integer, String, Text, ForeignKey, DateTime, create_engine
from sqlalchemy.orm import relationship, declarative_base, sessionmaker

Base = declarative_base()

class User(Base):
    __tablename__ = 'user'

    id = Column(Integer, primary_key=True, autoincrement=True)
    username = Column(String(100), nullable=False)
    email = Column(String(255), nullable=False, unique=True)
    role = Column(String(50), nullable=False, default='student') # 'student' or 'teacher'
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    # Relationships
    credential = relationship("UserCredential", back_populates="user", uselist=False, cascade="all, delete-orphan")
    quizzes = relationship("Quiz", back_populates="creator", cascade="all, delete-orphan")

class UserCredential(Base):
    __tablename__ = 'user_credential'

    id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey('user.id'), nullable=False, unique=True)
    password_hash = Column(String(255), nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    # Relationships
    user = relationship("User", back_populates="credential")

class Quiz(Base):
    __tablename__ = 'quiz'

    code = Column(String(6), primary_key=True) # 6-digit uppercase alphanumeric code
    title = Column(String(255), nullable=False)
    subject = Column(String(255))
    description = Column(Text)
    difficulty = Column(String(50), nullable=False, default='medium')
    questions_json = Column(Text, nullable=False) # JSON encoded list of questions, options, and explanations
    creator_id = Column(Integer, ForeignKey('user.id'), nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    # Relationships
    creator = relationship("User", back_populates="quizzes")
    submissions = relationship("Submission", back_populates="quiz", cascade="all, delete-orphan")

class Submission(Base):
    __tablename__ = 'submission'

    id = Column(Integer, primary_key=True, autoincrement=True)
    quiz_code = Column(String(6), ForeignKey('quiz.code'), nullable=False)
    student_name = Column(String(100), nullable=False)
    score = Column(Integer, nullable=False) # Grade % e.g. 80
    duration_seconds = Column(Integer, nullable=False)
    answers_json = Column(Text, nullable=False) # JSON list of questions and selected vs correct answer indices
    date = Column(String(100), nullable=False) # Formatted date string
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    # Relationships
    quiz = relationship("Quiz", back_populates="submissions")

def init_db(database_url):
    """Initializes the database connection and creates tables if they do not exist."""
    engine = create_engine(database_url, echo=False)
    Base.metadata.create_all(engine)
    return engine

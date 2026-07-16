import os
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from db_model import init_db


load_dotenv()

class DBEngine(object):
    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(DBEngine, cls).__new__(cls)
            
            database_url = os.getenv("DATABASE_URL", "sqlite:///quiznova.db")
            cls._instance.engine = init_db(database_url)
            cls._instance.Session = sessionmaker(bind=cls._instance.engine)
            
        return cls._instance

    def get_session(self):
        """Returns a new SQLAlchemy Session instance."""
        return self.Session()

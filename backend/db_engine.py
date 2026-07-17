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
            
            import time
            database_url = os.getenv("DATABASE_URL", "sqlite:///quiznova.db")
            
            # Retry connection loop (critical for Docker containers starting at different speeds)
            retries = 15
            while retries > 0:
                try:
                    cls._instance.engine = init_db(database_url)
                    # Attempt a simple query test
                    with cls._instance.engine.connect() as conn:
                        pass
                    break
                except Exception as err:
                    retries -= 1
                    if retries == 0:
                        print("Error: Could not connect to database after multiple retries. Exiting.")
                        raise err
                    print(f"Database connection failed: {str(err)}. Retrying in 3 seconds... ({retries} retries left)")
                    time.sleep(3)

            cls._instance.Session = sessionmaker(bind=cls._instance.engine)
            
        return cls._instance

    def get_session(self):
        """Returns a new SQLAlchemy Session instance."""
        return self.Session()

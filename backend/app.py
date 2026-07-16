import os
from flask import Flask
from flask_cors import CORS
from dotenv import load_dotenv

from user_api import user_api_bp
from quiz_api import quiz_api_bp


load_dotenv()

app = Flask(__name__)


CORS(app, resources={r"/api/*": {"origins": "*"}}, supports_credentials=True)


app.register_blueprint(user_api_bp)
app.register_blueprint(quiz_api_bp)

if __name__ == '__main__':
    port = int(os.getenv("PORT", 8080))
    app.run(host='0.0.0.0', port=port, debug=True)

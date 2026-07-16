# auth_middleware.py
import os
import jwt
from functools import wraps
from flask import request, jsonify, make_response
from user_dao import UserDAO

JWT_SECRET = os.getenv("JWT_SECRET", "quiznova_super_secret_key_12345")

def build_cors_preflight_response():
    """Builds a CORS OK preflight response for OPTIONS requests."""
    response = make_response()
    response.headers.add("Access-Control-Allow-Origin", "*")
    response.headers.add("Access-Control-Allow-Headers", "Content-Type,Authorization")
    response.headers.add("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS")
    return response

def token_required(f):
    """JWT decorator check. Decodes user metadata, bypassing preflight OPTIONS requests."""
    @wraps(f)
    def decorated(*args, **kwargs):
        if request.method == 'OPTIONS':
            return build_cors_preflight_response()
            
        token = None
        if 'Authorization' in request.headers:
            auth_header = request.headers['Authorization']
            if auth_header.startswith('Bearer '):
                token = auth_header.split(" ")[1]
        
        if not token:
            return jsonify({'message': 'Authorization token is missing!'}), 401
        
        try:
            data = jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
            user_id = data.get('user_id')
            user_dao = UserDAO()
            user = user_dao.get_user_by_id(user_id)
            if not user:
                return jsonify({'message': 'User session is invalid. Please register/log in again.'}), 401
            
            current_user = {
                'user_id': user.id,
                'username': user.username,
                'email': user.email,
                'role': user.role
            }
        except jwt.ExpiredSignatureError:
            return jsonify({'message': 'Session expired. Please log in again.'}), 401
        except jwt.InvalidTokenError:
            return jsonify({'message': 'Invalid session. Please log in again.'}), 401
            
        return f(current_user, *args, **kwargs)
    return decorated

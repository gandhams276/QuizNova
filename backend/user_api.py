# user_api.py
import datetime
import jwt
from flask import Blueprint, request, jsonify
from user_dao import UserDAO
from auth_middleware import build_cors_preflight_response, JWT_SECRET

user_api_bp = Blueprint('user_api', __name__)
user_dao = UserDAO()

@user_api_bp.route('/api/auth/signup', methods=['POST', 'OPTIONS'])
def signup():
    if request.method == 'OPTIONS':
        return build_cors_preflight_response()
        
    data = request.get_json()
    username = data.get('username')
    email = data.get('email')
    password = data.get('password')
    role = data.get('role', 'student')

    if not username or not email or not password:
        return jsonify({'message': 'Please provide name, email, and password.'}), 400

    try:
        new_user = user_dao.create_user(username, email, password, role)
        
        # Generate token
        token = jwt.encode({
            'user_id': new_user['id'],
            'username': new_user['username'],
            'email': new_user['email'],
            'role': new_user['role'],
            'exp': datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=24)
        }, JWT_SECRET, algorithm="HS256")

        return jsonify({
            'message': 'Account created successfully!',
            'token': token,
            'user': {
                'username': new_user['username'],
                'email': new_user['email'],
                'role': new_user['role']
            }
        }), 201

    except ValueError as val_err:
        return jsonify({'message': str(val_err)}), 409
    except Exception as e:
        return jsonify({'message': f'Server error: {str(e)}'}), 500

@user_api_bp.route('/api/auth/login', methods=['POST', 'OPTIONS'])
def login():
    if request.method == 'OPTIONS':
        return build_cors_preflight_response()

    data = request.get_json()
    email = data.get('email')
    password = data.get('password')

    if not email or not password:
        return jsonify({'message': 'Email and password are required.'}), 400

    try:
        user = user_dao.verify_user(email, password)
        if not user:
            return jsonify({'message': 'Invalid email or password.'}), 401

        # Generate token
        token = jwt.encode({
            'user_id': user['id'],
            'username': user['username'],
            'email': user['email'],
            'role': user['role'],
            'exp': datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=24)
        }, JWT_SECRET, algorithm="HS256")

        return jsonify({
            'message': 'Welcome back!',
            'token': token,
            'user': {
                'username': user['username'],
                'email': user['email'],
                'role': user['role']
            }
        }), 200

    except Exception as e:
        return jsonify({'message': f'Server error: {str(e)}'}), 500

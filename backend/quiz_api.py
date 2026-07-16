# quiz_api.py
import os
import json
import random
import string
import requests
from flask import Blueprint, request, jsonify
from quiz_dao import QuizDAO
from auth_middleware import token_required, build_cors_preflight_response

quiz_api_bp = Blueprint('quiz_api', __name__)
quiz_dao = QuizDAO()

@quiz_api_bp.route('/api/quizzes/generate', methods=['POST', 'OPTIONS'])
@token_required
def generate_quiz_content(current_user):
    if request.method == 'OPTIONS':
        return build_cors_preflight_response()

    data = request.get_json()
    source_type = data.get('sourceType', 'topic')
    source_data = data.get('sourceData', '')
    num_questions = int(data.get('numQuestions', 5))
    difficulty = data.get('difficulty', 'medium')

    if not source_data:
        return jsonify({'message': 'Source text or topic is required for generation.'}), 400

    # Read API Key
    gemini_key = os.getenv("GEMINI_API_KEY", "")
    if not gemini_key:
        return jsonify({'message': 'Google Gemini API key is not configured on the backend server. Please add it to your .env file.'}), 500

    # Build prompt
    if source_type == 'document':
        prompt = f"""
You are an expert quiz generator.
Analyze the following document text and generate a multiple-choice comprehension quiz:
"{source_data[:1000000]}"

Difficulty level: {difficulty}.
Number of questions: {num_questions}.

Return the quiz strictly structured in JSON format. Do not return any markdown wraps or explainers outside of the JSON.
The JSON must match the following schema:
{{
  "subject": "Quiz Title from document content",
  "description": "A short summary description of the quiz.",
  "questions": [
    {{
      "question": "The question text?",
      "options": ["A. Option text", "B. Option text", "C. Option text", "D. Option text"],
      "correct_answer": 0,
      "explanation": "Why this option is correct."
    }}
  ]
}}
"""
    else:
        prompt = f"""
You are an expert quiz generator.
Generate a multiple-choice quiz about: "{source_data}".
Difficulty level: {difficulty}.
Number of questions: {num_questions}.

Return the quiz strictly structured in JSON format. Do not return any markdown wraps or explainers outside of the JSON.
The JSON must match the following schema:
{{
  "subject": "Name of the topic",
  "description": "A short summary description of the quiz.",
  "questions": [
    {{
      "question": "The question text?",
      "options": ["A. Option text", "B. Option text", "C. Option text", "D. Option text"],
      "correct_answer": 0,
      "explanation": "Why this option is correct."
    }}
  ]
}}
"""

    try:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key={gemini_key}"
        headers = {'Content-Type': 'application/json'}
        payload = {
            "contents": [
                {
                    "parts": [
                        {
                            "text": prompt
                        }
                    ]
                }
            ],
            "generationConfig": {
                "responseMimeType": "application/json"
            }
        }

        response = requests.post(url, headers=headers, json=payload, timeout=60)
        
        if response.status_code != 200:
            return jsonify({'message': f"Gemini API returned status code {response.status_code}: {response.text}"}), response.status_code

        res_data = response.json()
        content_text = res_data['candidates'][0]['content']['parts'][0]['text']
        quiz_json = json.loads(content_text)

        return jsonify(quiz_json), 200

    except Exception as e:
        return jsonify({'message': f"Failed to generate quiz: {str(e)}"}), 500

@quiz_api_bp.route('/api/quizzes', methods=['POST', 'GET', 'OPTIONS'])
@token_required
def quizzes_handler(current_user):
    if request.method == 'OPTIONS':
        return build_cors_preflight_response()

    try:
        if request.method == 'POST':
            data = request.get_json()
            title = data.get('title')
            subject = data.get('subject', 'General')
            description = data.get('description', '')
            difficulty = data.get('difficulty', 'medium')
            questions = data.get('questions')

            if not title or not questions:
                return jsonify({'message': 'Quiz title and questions are required.'}), 400

            # Generate unique 6-character code
            code = ''.join(random.choices(string.ascii_uppercase + string.digits, k=6))
            while quiz_dao.code_exists(code):
                code = ''.join(random.choices(string.ascii_uppercase + string.digits, k=6))

            quiz_details = quiz_dao.create_quiz(
                code=code,
                title=title,
                subject=subject,
                description=description,
                difficulty=difficulty,
                questions=questions,
                creator_id=current_user['user_id']
            )

            return jsonify({
                'message': 'Quiz registered successfully!',
                'quiz': {
                    'code': quiz_details['code'],
                    'title': quiz_details['title'],
                    'subject': quiz_details['subject'],
                    'description': quiz_details['description'],
                    'difficulty': quiz_details['difficulty'],
                    'date': quiz_details['date'],
                    'creator': current_user['username'],
                    'questions': quiz_details['questions']
                }
            }), 201

        else:
            # GET: Fetch all quizzes created by this user
            user_quizzes = quiz_dao.get_user_quizzes(current_user['user_id'])
            return jsonify(user_quizzes), 200

    except Exception as e:
        return jsonify({'message': f'Server error: {str(e)}'}), 500

@quiz_api_bp.route('/api/quizzes/<code>', methods=['GET', 'DELETE', 'OPTIONS'])
def quiz_detail(code):
    if request.method == 'OPTIONS':
        return build_cors_preflight_response()

    try:
        normalized_code = code.upper().strip()
        
        if request.method == 'GET':
            # Public endpoint for student taking test
            quiz = quiz_dao.get_quiz_by_code(normalized_code)
            if not quiz:
                return jsonify({'message': 'Quiz code not found.'}), 404
            return jsonify(quiz), 200

        elif request.method == 'DELETE':
            # Secure endpoint
            token = None
            if 'Authorization' in request.headers:
                auth_header = request.headers['Authorization']
                if auth_header.startswith('Bearer '):
                    token = auth_header.split(" ")[1]
            
            if not token:
                return jsonify({'message': 'Unauthorized delete attempt.'}), 401

            import jwt
            from auth_middleware import JWT_SECRET
            data = jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
            
            success, msg = quiz_dao.delete_quiz(normalized_code, data['user_id'])
            if success:
                return jsonify({'message': msg}), 200
            else:
                return jsonify({'message': msg}), 403

    except Exception as e:
        return jsonify({'message': f'Server error: {str(e)}'}), 500

@quiz_api_bp.route('/api/quizzes/<code>/submit', methods=['POST', 'OPTIONS'])
def submit_quiz_score(code):
    if request.method == 'OPTIONS':
        return build_cors_preflight_response()

    data = request.get_json()
    student_name = data.get('studentName', 'Anonymous')
    score = data.get('score')
    duration = data.get('timeSpent', 0)
    results = data.get('results')

    if score is None or not results:
        return jsonify({'message': 'Score and results payload is required.'}), 400

    try:
        normalized_code = code.upper().strip()
        quiz_dao.save_submission(
            quiz_code=normalized_code,
            student_name=student_name,
            score=score,
            duration_seconds=duration,
            results=results
        )
        return jsonify({'message': 'Test results submitted successfully!'}), 201
    except ValueError as val_err:
        return jsonify({'message': str(val_err)}), 404
    except Exception as e:
        return jsonify({'message': f'Server error: {str(e)}'}), 500

@quiz_api_bp.route('/api/quizzes/<code>/submissions', methods=['GET', 'OPTIONS'])
@token_required
def quiz_submissions(current_user, code):
    if request.method == 'OPTIONS':
        return build_cors_preflight_response()

    try:
        normalized_code = code.upper().strip()
        submissions = quiz_dao.get_quiz_submissions(normalized_code, current_user['user_id'])
        return jsonify(submissions), 200
    except PermissionError as perm_err:
        return jsonify({'message': str(perm_err)}), 403
    except ValueError as val_err:
        return jsonify({'message': str(val_err)}), 404
    except Exception as e:
        return jsonify({'message': f'Server error: {str(e)}'}), 500

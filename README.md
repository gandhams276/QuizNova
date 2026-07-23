
QuizNova is a full-stack web application that uses Google's Gemini API to generate quizzes from a topic or uploaded content. Teachers can create and manage quizzes, while students can take quizzes using a unique access code and view their results instantly.

---

- 🤖 **AI Quiz Generation**
  - Generate multiple-choice quizzes from a topic or text using Google Gemini 1.5 Flash.
  - Supports large text inputs for creating detailed assessments.

- 👥 **User Authentication**
  - JWT-based authentication.
  - Separate roles for teachers and students.

- 📝 **Quiz Management**
  - Teachers can create, edit, and manage quizzes.
  - Each quiz is assigned a unique access code for students.

- 🎯 **Interactive Quiz Experience**
  - Clean quiz interface with timers and instant scoring.
  - Detailed explanations shown after quiz completion.

- 📊 **Teacher Dashboard**
  - View student submissions.
  - Track scores and quiz performance.

- 🎨 **Theme Support**
  - Multiple built-in themes including Dark, Light, Sunset, and Emerald.

---
- React
- Vite
- Vanilla CSS
- Lucide React Icons
- Flask
- Flask-CORS
- PyJWT
- Requests
- MySQL
- SQLAlchemy ORM
- Google Gemini 1.5 Flash API

---

```text
QuizNova/
├── backend/
│   ├── tests/
│   ├── app.py
│   ├── auth_middleware.py
│   ├── db_engine.py
│   ├── db_model.py
│   ├── quiz_api.py
│   ├── quiz_dao.py
│   ├── user_api.py
│   ├── user_dao.py
│   └── .env.example
│
├── src/
│   ├── components/
│   ├── pages/
│   ├── App.jsx
│   └── index.css
│
├── index.html
└── package.json
```

---

- Node.js (v20 or later)
- Python 3.10+
- Google Gemini API key

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate it:

**Windows**

```bash
.\venv\Scripts\Activate.ps1
```

**macOS/Linux**

```bash
source venv/bin/activate
```

Install dependencies:

```bash
pip install -r reqs.txt
```

Create a `.env` file from the example:

```bash
cp .env.example .env
```

Add your Gemini API key and a custom JWT secret (you can use any random, secure string). 

> [!TIP]
> You can generate a secure random `JWT_SECRET` key by running this in your terminal:
> ```bash
> python -c "import secrets; print(secrets.token_hex(32))"
> ```

```env
GEMINI_API_KEY=your_api_key
JWT_SECRET=your_secret_key
```

Start the backend:

```bash
python app.py
```

The server will run at:

```
http://localhost:8080
```

---

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open your browser and visit:

```
http://localhost:5173
```

---

## 💾 Database Schema

The application uses **MySQL** (configured in `.env` via SQLAlchemy) with three main tables:

### 1. `Users`
Stores user credential profiles:
* `username`: Profile display nickname.
* `email`: Registration email.
* `password`: Securely hashed password credential.
* `role`: User account permissions (`teacher` or `student`).

### 2. `Quizzes`
Stores assessment details:
* `title`: Topic or exam label.
* `subject`: Custom subject classification.
* `difficulty`: Level of analytical challenge (`easy`, `medium`, `hard`).
* `questions`: JSON representation of MCQs and explanations.
* `creator`: User ID reference.
* `code`: Unique 6-character access string.

### 3. `Submissions`
Tracks completed test attempts:
* `student_name`: Name entered by test taker.
* `score`: Quiz performance grade percentage.
* `duration`: Seconds spent taking the quiz.
* `responses`: JSON representation of selected options.
* `submission_time`: Formatted completion timestamp.

---

## 🧪 Running Tests

The application includes automated backend testing.

### Run Tests
To run the Python backend tests from the project root:

```bash
python -m unittest backend/tests/test_auth.py
```

These tests automatically use an in-memory SQLite database to run validation on user signup and login APIs without affecting your development database.

---

## 🐳 Docker Deployment (Containerized Execution)

For a fully automated setup that handles the frontend server, python APIs, and the MySQL database in containerized isolation, use **Docker Compose**.

### Prerequisites
Make sure you have [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running on your machine.

### Spin up the Application

1. Open your terminal at the project root directory.
2. Build and launch all services in the background:
   ```bash
   docker-compose up --build
   ```
3. Open your browser and navigate to:
   * **Frontend**: `http://localhost` (Port 80)
   * **API Backend**: `http://localhost:8080` (Port 8080)

*The compose cluster loads your `GEMINI_API_KEY` and secret tokens automatically from your `backend/.env` configuration.*

To stop the running containers:
```bash
docker-compose down
```

---

## 🚀 Future Roadmap

* 📈 **Leaderboards**: Dashboard metrics and statistics ranking.
* 📝 **Manual Editing**: Ability to edit AI-generated questions before publishing.
* 📊 **CSV Export**: Ability to download student grades sheet in CSV format.
* 🖼️ **Media Integration**: Support for image/diagram-based questions.
* 🗄️ **PostgreSQL Support**: Out-of-the-box configurations for production deployment.

---


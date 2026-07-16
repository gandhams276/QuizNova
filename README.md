
QuizNova is a full-stack web application that uses Google's Gemini API to generate quizzes from a topic or uploaded content. Teachers can create and manage quizzes, while students can take quizzes using a unique access code and view their results instantly.

---

- 🤖 **AI Quiz Generation**
  - Generate multiple-choice quizzes from a topic or text using Google Gemini 3.5 Flash.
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
- Google Gemini 3.5 Flash API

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

Add your Gemini API key and JWT secret:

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

The application uses SQLite with three main tables.
Stores user information including:
- username
- email
- hashed password
- role (Teacher or Student)
Stores quiz details such as:
- title
- subject
- difficulty
- questions
- creator
- unique quiz code
Stores quiz attempts including:
- student name
- score
- duration
- responses
- submission time

---

- Export quiz results to CSV
- Question editing after AI generation
- Support for image-based questions
- Leaderboards and quiz statistics
- PostgreSQL deployment support

---


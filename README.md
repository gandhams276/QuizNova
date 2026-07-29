# ⚡ QuizNova – Production-Grade AI Assessment Platform

[![Build & Test](https://github.com/gandhams276/QuizNova/actions/workflows/test.yml/badge.svg)](https://github.com/gandhams276/QuizNova/actions/workflows/test.yml)
[![Docker Support](https://img.shields.io/badge/Docker-Containerized-blue)](https://docker.com)
[![Model](https://img.shields.io/badge/AI-Gemini%201.5%20Flash-orange)](https://ai.google.dev)

QuizNova is a full-stack, containerized web application that leverages the **Google Gemini 1.5 Flash API** to generate structured, multi-choice assessments from custom prompts or uploaded content in under 10 seconds. 

Engineered with a modular Python/Flask REST API backend, React frontend, and MySQL database persistence, QuizNova provides role-based access controls (RBAC) for teachers to create/manage assessments and students to take timed quizzes with automated grading.

---

### 🏗️ Technical Highlights & Engineering Decisions

* **Structured LLM Output Guardrails:** Implemented JSON schema enforcement and retry logic around the Gemini 1.5 Flash API to ensure 100% compliant quiz data structures before ORM persistence.
* **Microservices Architecture:** Decoupled backend architecture using Data Access Objects (DAO pattern), explicit JWT middleware authentication, and environment-isolated database connections.
* **Zero-Downtime Containerization:** Fully orchestrated multi-tier Docker Compose environment uniting Nginx/React frontend, Flask WSGI application server, and MySQL database cluster.
* **Automated Test Suite:** Built-in Python `unittest` suite using in-memory SQLite mocking for auth integration and API endpoint verification.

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

## 📐 Architecture & Data Flow

Below is the high-level architecture and data flow diagram of QuizNova, showcasing how the frontend, Flask API middleware, Google Gemini LLM, and Database interact:

```mermaid
graph TD
    %% Styling definitions
    classDef client fill:#e0f2fe,stroke:#0284c7,stroke-width:2px,color:#0369a1;
    classDef server fill:#f3e8ff,stroke:#7c3aed,stroke-width:2px,color:#6b21a8;
    classDef database fill:#ecfdf5,stroke:#059669,stroke-width:2px,color:#065f46;
    classDef external fill:#fff7ed,stroke:#ea580c,stroke-width:2px,color:#9a3412;

    %% Nodes
    subgraph Client ["Client (React + Vite)"]
        UI["User Interface (Teacher/Student)"]:::client
        Theme["Theme & CSS Engine"]:::client
        UI -.-> Theme
    end

    subgraph API ["API Middleware (Flask)"]
        Router["Flask Router<br/>(quiz_api.py / user_api.py)"]:::server
        Auth["JWT Auth Middleware<br/>(auth_middleware.py)"]:::server
        Router --> Auth
    end

    subgraph LLM ["AI Foundation"]
        Gemini["Google Gemini 1.5 Flash API"]:::external
    end

    subgraph DB ["Data Store (MySQL / SQLAlchemy)"]
        DAO["DAO & Model layer<br/>(quiz_dao.py / user_dao.py)"]:::database
        Store[("MySQL / SQLite<br/>Database")]:::database
        DAO --> Store
    end

    %% Interactions / Data Flow
    UI -->|"1. Web Traffic (HTTPS + JWT)"| Router
    Router -->|"2. Authenticate Request"| Auth
    Router -->|"3. Send Context & Prompt"| Gemini
    Gemini -->|"4. Structured Quiz JSON"| Router
    Router -->|"5. CRUD Operations"| DAO
    Router -->|"6. Response Payloads"| UI
```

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


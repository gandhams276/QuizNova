import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import QuizArena from './pages/QuizArena';
import Results from './pages/Results';
import Settings from './pages/Settings';
import Auth from './pages/Auth';
import { generateLocalTopicQuiz } from './utils/localGenerator';
import { getQuizzes, getQuizByCode, createQuiz, submitQuizScore } from './services/apiService';

export default function App() {
  const [activePage, setActivePage] = useState('home');
  const [authToken, setAuthToken] = useState(() => localStorage.getItem('quiznova_token') || '');
  const [userName, setUserName] = useState(() => localStorage.getItem('quiznova_username') || '');
  const [userRole, setUserRole] = useState(() => localStorage.getItem('quiznova_userrole') || 'student');
  const [theme, setTheme] = useState(() => localStorage.getItem('quiznova_theme') || 'space');
  const [quizzes, setQuizzes] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizResults, setQuizResults] = useState([]);
  const [timeSpent, setTimeSpent] = useState(0);

  useEffect(() => {
    if (theme && theme !== 'space') {
      document.documentElement.setAttribute('data-theme', theme);
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
  }, [theme]);

  useEffect(() => {
    if (!authToken) {
      setQuizzes([]);
      return;
    }

    const fetchQuizzes = async () => {
      try {
        const data = await getQuizzes();
        setQuizzes(data);
      } catch (err) {
        console.error("Failed to fetch quizzes from server:", err);
      }
    };

    fetchQuizzes();
  }, [authToken]);

  useEffect(() => {
    const handleUnauthorized = () => {
      handleLogOut();
    };
    window.addEventListener('quiznova-unauthorized', handleUnauthorized);
    return () => window.removeEventListener('quiznova-unauthorized', handleUnauthorized);
  }, []);

  useEffect(() => {
    if (authToken) {
      const lastActive = localStorage.getItem('quiznova_last_active');
      if (lastActive) {
        const timeDiff = Date.now() - parseInt(lastActive, 10);
        const timeoutMs = 30 * 60 * 1000; // 30 minutes
        if (timeDiff > timeoutMs) {
          handleLogOut();
          alert("You have been logged out due to 30 minutes of inactivity.");
        }
      }
      localStorage.setItem('quiznova_last_active', Date.now().toString());
    }
  }, [authToken]);

  useEffect(() => {
    if (!authToken) return;

    let timeoutId;
    let lastStorageWrite = Date.now();
    const timeoutMs = 30 * 60 * 1000; // 30 minutes

    const resetInactivityTimer = () => {
      const now = Date.now();
      if (now - lastStorageWrite > 10000) {
        localStorage.setItem('quiznova_last_active', now.toString());
        lastStorageWrite = now;
      }

      if (timeoutId) clearTimeout(timeoutId);
      
      timeoutId = setTimeout(() => {
        handleLogOut();
        alert("You have been logged out due to 30 minutes of inactivity.");
      }, timeoutMs);
    };

    resetInactivityTimer();
    const events = ['mousemove', 'keydown', 'mousedown', 'touchstart', 'scroll', 'click'];
    events.forEach(event => {
      window.addEventListener(event, resetInactivityTimer);
    });

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      events.forEach(event => {
        window.removeEventListener(event, resetInactivityTimer);
      });
    };
  }, [authToken]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    if (code) {
      const normalizedCode = code.toUpperCase();
      
      const fetchQuizAndStart = async () => {
        try {
          const quiz = await getQuizByCode(normalizedCode);
          setActiveQuiz(quiz);
          if (userName) {
            setActivePage('arena');
          } else {
            setActivePage('home');
          }
        } catch (err) {
          console.error("Failed to load deep linked quiz code:", err);
        }
      };

      fetchQuizAndStart();
    }
  }, [userName]);

  const handleAuthSuccess = (token, user) => {
    // Reset the activity timestamp before changing the token state to prevent immediate logout triggers
    localStorage.setItem('quiznova_last_active', Date.now().toString());

    setAuthToken(token);
    setUserName(user.username);
    setUserRole(user.role);

    localStorage.setItem('quiznova_token', token);
    localStorage.setItem('quiznova_username', user.username);
    localStorage.setItem('quiznova_userrole', user.role);

    if (user.role === 'teacher') {
      setActivePage('dashboard');
    } else {
      setActivePage('home');
    }
  };

  const handleLogOut = () => {
    setAuthToken('');
    setUserName('');
    setUserRole('student');
    setQuizzes([]);
    setSubmissions([]);

    localStorage.removeItem('quiznova_token');
    localStorage.removeItem('quiznova_username');
    localStorage.removeItem('quiznova_userrole');
    localStorage.removeItem('quiznova_last_active');
    
    setActivePage('home');
  };

  const handleSetUserName = (val) => {
    setUserName(val);
    localStorage.setItem('quiznova_username', val);
  };

  const handleSetUserRole = (val) => {
    setUserRole(val);
    localStorage.setItem('quiznova_userrole', val);
  };



  const handleJoinQuiz = async (code) => {
    const normalizedCode = code.toUpperCase().trim();
    try {
      const quiz = await getQuizByCode(normalizedCode);
      setActiveQuiz(quiz);
      setActivePage('arena');
      return true;
    } catch (err) {
      console.error("Failed to connect to backend server for code lookup:", err);
    }
    return false;
  };

  const handleTakeRandomTopic = async (topicName) => {
    const generated = generateLocalTopicQuiz(topicName, 5, 'medium');

    const payload = {
      title: `${topicName} Practice Quiz`,
      subject: generated.subject,
      description: generated.description,
      difficulty: 'medium',
      questions: generated.questions
    };

    if (authToken) {
      try {
        const data = await createQuiz(
          payload.title,
          payload.subject,
          payload.description,
          payload.difficulty,
          payload.questions
        );
        setQuizzes([data.quiz, ...quizzes]);
        setActiveQuiz(data.quiz);
        setActivePage('arena');
        return;
      } catch (err) {
        console.error("Failed to register practice quiz on server, running locally:", err);
      }
    }

    const tempCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    const localQuiz = {
      ...payload,
      code: tempCode,
      creator: 'Self Practice',
      date: new Date().toLocaleDateString()
    };
    setActiveQuiz(localQuiz);
    setActivePage('arena');
  };

  const handleSubmitResults = async (quizCode, score, results, totalSecondsSpent) => {
    try {
      await submitQuizScore(quizCode, userName || 'Anonymous', score, totalSecondsSpent, results);
      console.log("Results successfully registered on backend db.");
    } catch (err) {
      console.error("Failed to save results on backend database:", err);
    }

    setQuizScore(score);
    setQuizResults(results);
    setTimeSpent(totalSecondsSpent);
    setActivePage('results');
  };

  const handleRetake = () => {
    if (activeQuiz) {
      setActivePage('arena');
    }
  };

  const handleQuit = () => {
    setActiveQuiz(null);
    setActivePage('home');
  };

  const renderPage = () => {
    switch (activePage) {
      case 'home':
        return (
          <Home 
            userName={userName}
            setUserName={handleSetUserName}
            userRole={userRole}
            setUserRole={handleSetUserRole}
            onJoinQuiz={handleJoinQuiz}
            onTakeRandomTopic={handleTakeRandomTopic}
            setActivePage={setActivePage}
          />
        );
      case 'dashboard':
        if (!authToken) {
          return <Auth onAuthSuccess={handleAuthSuccess} />;
        }
        return (
          <Dashboard 
            userName={userName}
            quizzes={quizzes}
            setQuizzes={setQuizzes}
            submissions={submissions}
            setSubmissions={setSubmissions}
            onStartQuiz={(quiz) => {
              setActiveQuiz(quiz);
              setActivePage('arena');
            }}
            setActivePage={setActivePage}
            authToken={authToken}
          />
        );
      case 'arena':
        return (
          <QuizArena 
            quiz={activeQuiz}
            studentName={userName}
            onSubmitResults={handleSubmitResults}
            onQuit={handleQuit}
          />
        );
      case 'results':
        return (
          <Results 
            quiz={activeQuiz}
            score={quizScore}
            results={quizResults}
            timeSpent={timeSpent}
            onRetake={handleRetake}
            onGoHome={handleQuit}
            onGoDashboard={() => {
              setActiveQuiz(null);
              setActivePage('dashboard');
            }}
          />
        );
      case 'settings':
        return (
          <Settings 
            userName={userName}
            setUserName={handleSetUserName}
            userRole={userRole}
            setUserRole={handleSetUserRole}
            theme={theme}
            setTheme={setTheme}
            authToken={authToken}
            onLogOut={handleLogOut}
          />
        );
      default:
        return <Home />;
    }
  };

  return (
    <div className="app-container">
      {activePage !== 'arena' && (
        <Navbar 
          activePage={activePage} 
          setActivePage={setActivePage} 
          userName={userName}
          userRole={userRole}
          onLogOut={handleLogOut}
        />
      )}
      
      <main className="main-content">
        {renderPage()}
      </main>
    </div>
  );
}

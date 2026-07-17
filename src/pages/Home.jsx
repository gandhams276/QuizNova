import React, { useState } from 'react';
import { BookOpen, Award, Sparkles, Compass, History, Globe, FileCode, Users, PlusCircle } from 'lucide-react';
import './Home.css';

const INTEREST_TOPICS = [
  { id: 'space', name: 'Space Exploration', icon: Compass },
  { id: 'history', name: 'World History', icon: History },
  { id: 'science', name: 'General Science', icon: Globe },
  { id: 'programming', name: 'Computer Coding', icon: FileCode }
];

const SURPRISE_TOPICS = [
  'Quantum Mechanics',
  'Ancient Civilizations',
  'Deep Ocean Biology',
  'Artificial Intelligence Ethics',
  'Greek Mythology',
  'Cybersecurity Basics',
  'Renewable Energy Tech',
  'History of Renaissance Art',
  'Astronomy and Black Holes',
  'Shakespearean Literature'
];

export default function Home({ 
  userName, 
  setUserName, 
  userRole, 
  setUserRole, 
  onJoinQuiz, 
  onTakeRandomTopic,
  setActivePage 
}) {
  const [nameInput, setNameInput] = useState('');
  const [roleInput, setRoleInput] = useState('student');
  const [quizCode, setQuizCode] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSetupSubmit = (e) => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    setUserName(nameInput.trim());
    setUserRole('student');
  };

  const handleJoinSubmit = (e) => {
    e.preventDefault();
    if (!quizCode.trim()) return;
    setErrorMsg('');
    const success = onJoinQuiz(quizCode.trim().toUpperCase());
    if (!success) {
      setErrorMsg('Quiz code not found. Make sure the code is correct!');
    }
  };

  const handleSurpriseMe = () => {
    const randomIdx = Math.floor(Math.random() * SURPRISE_TOPICS.length);
    const randomTopic = SURPRISE_TOPICS[randomIdx];
    onTakeRandomTopic(randomTopic);
  };

  if (!userName) {
    return (
      <div className="setup-overlay glass-card animate-fade-in">
        <h2 className="setup-title text-glow text-gradient">Welcome to QuizNova</h2>
        <p className="portal-desc" style={{ marginBottom: '20px' }}>To get started, please set up a quick nickname to join class quizzes, or log in to create quizzes.</p>
        
        <form onSubmit={handleSetupSubmit}>
          <div className="form-group" style={{ marginBottom: '20px' }}>
            <label className="form-label" htmlFor="username">Enter your Name / Nickname</label>
            <input 
              className="form-input" 
              type="text" 
              id="username"
              placeholder="e.g. Alex" 
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              required
              maxLength={20}
            />
          </div>

          <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
            <Sparkles size={18} />
            <span>Enter Student Arena</span>
          </button>
        </form>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', borderTop: '1px solid var(--border-glass)', paddingTop: '20px', marginTop: '20px' }}>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Are you a teacher or quiz creator?</p>
          <button 
            type="button" 
            className="btn-secondary" 
            onClick={() => setActivePage('dashboard')}
            style={{ width: '100%', justifyContent: 'center' }}
          >
            Sign In / Register as Creator
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="home-container animate-fade-in">
      <section className="hero-section">
        <h1 className="hero-title text-gradient">Create, Take, and Conquer Quizzes</h1>
        <p className="hero-subtitle">Upload learning files to create immediate exams, join tests shared by creators, or explore random topics of interest below!</p>
      </section>

      <section className="portal-selector">
        <div className="glass-card portal-card">
          <div>
            <div className="portal-header">
              <Award className="portal-icon" size={24} />
              <h3>Student Arena</h3>
            </div>
            <p className="portal-desc">
              Have an access code from your instructor? Enter it below to join the classroom quiz, or click any topic to start a custom practice run.
            </p>
          </div>
          
          <form onSubmit={handleJoinSubmit}>
            <div className="code-input-group">
              <input 
                className="form-input code-input"
                type="text"
                placeholder="6-DIGIT CODE"
                value={quizCode}
                onChange={(e) => setQuizCode(e.target.value)}
                maxLength={6}
                required
              />
              <button type="submit" className="btn-primary">
                Join Quiz
              </button>
            </div>
            {errorMsg && <p style={{ color: 'var(--color-danger)', fontSize: '0.85rem', marginTop: '8px' }}>{errorMsg}</p>}
          </form>
        </div>

        <div className="glass-card portal-card">
          <div>
            <div className="portal-header">
              <PlusCircle className="portal-icon pink" size={24} />
              <h3>Creator Dashboard</h3>
            </div>
            <p className="portal-desc">
              Upload documents (text/markdown) or enter a custom prompt. Set difficulty levels, specify question counts, customize options, and distribute unique access codes.
            </p>
          </div>
          
          <button 
            type="button" 
            className="btn-primary" 
            style={{ width: '100%', justifyContent: 'center', background: 'linear-gradient(135deg, var(--color-secondary), var(--color-primary))', boxShadow: 'var(--shadow-glow-pink)' }}
            onClick={() => setActivePage('dashboard')}
          >
            <Users size={18} />
            <span>Open Creator Portal</span>
          </button>
        </div>
      </section>

      <section className="topics-section">
        <div className="section-header">
          <h3 className="section-title">Explore Topics of Interest</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Select a topic below to generate a quick practice quiz.</p>
        </div>

        <div className="topics-grid">
          {INTEREST_TOPICS.map((topic) => {
            const Icon = topic.icon;
            return (
              <div 
                key={topic.id} 
                className="topic-card animate-fade-in"
                onClick={() => onTakeRandomTopic(topic.name)}
              >
                <Icon className="topic-icon" size={32} />
                <span className="topic-name">{topic.name}</span>
              </div>
            );
          })}
        </div>

        <div className="surprise-me-container">
          <button className="btn-primary btn-surprise" onClick={handleSurpriseMe}>
            <Sparkles size={20} />
            <span>Surprise Me! (Random Topic)</span>
          </button>
        </div>
      </section>
    </div>
  );
}

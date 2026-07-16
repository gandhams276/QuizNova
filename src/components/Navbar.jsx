import React from 'react';
import { Zap, BookOpen, Layers, Settings, User } from 'lucide-react';
import './Navbar.css';

/**
 * Navbar Component for QuizNova
 */
export default function Navbar({ activePage, setActivePage, userName, userRole }) {
  return (
    <nav className="navbar">
      <div className="nav-links">
        <button 
          className={`nav-link ${activePage === 'home' || activePage === 'arena' ? 'active' : ''}`}
          onClick={() => setActivePage('home')}
        >
          <BookOpen size={16} />
          <span>Arena</span>
        </button>
        <button 
          className={`nav-link ${activePage === 'dashboard' ? 'active' : ''}`}
          onClick={() => setActivePage('dashboard')}
        >
          <Layers size={16} />
          <span>Creator Portal</span>
        </button>
        <button 
          className={`nav-link ${activePage === 'settings' ? 'active' : ''}`}
          onClick={() => setActivePage('settings')}
        >
          <Settings size={16} />
          <span>Settings</span>
        </button>
      </div>

      <div className="nav-brand" onClick={() => setActivePage('home')}>
        <Zap className="nav-logo-icon" size={24} fill="currentColor" />
        <span className="nav-logo-text">QuizNova</span>
      </div>

      <div className="nav-profile">
        {userName ? (
          <div className="user-badge animate-fade-in">
            <div className="user-avatar" />
            <span className="user-name">
              {userName} ({userRole === 'teacher' ? 'Creator' : 'Student'})
            </span>
          </div>
        ) : (
          <button 
            className="nav-link"
            onClick={() => setActivePage('settings')}
            title="Setup Profile"
          >
            <User size={16} />
            <span>Profile</span>
          </button>
        )}
      </div>
    </nav>
  );
}

import React, { useState, useEffect, useRef } from 'react';
import { Zap, BookOpen, Layers, Settings, User, LogOut, ChevronDown } from 'lucide-react';
import './Navbar.css';

/**
 * Navbar Component for QuizNova with user profile dropdown
 */
export default function Navbar({ activePage, setActivePage, userName, userRole, onLogOut }) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleDropdownItemClick = (page) => {
    setActivePage(page);
    setDropdownOpen(false);
  };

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
          onClick={() => {
            if (!localStorage.getItem('quiznova_token')) {
              setActivePage('dashboard'); // Shows Auth page
            } else if (userRole === 'teacher') {
              setActivePage('dashboard'); // Opens Creator portal
            } else {
              alert("Only Teacher accounts can access the Creator Portal. You can change your role in Settings or register a Teacher account.");
            }
          }}
        >
          <Layers size={16} />
          <span>Creator Portal</span>
        </button>
      </div>

      <div className="nav-brand" onClick={() => setActivePage('home')}>
        <Zap className="nav-logo-icon" size={24} fill="currentColor" />
        <span className="nav-logo-text">QuizNova</span>
      </div>

      <div className="nav-profile" ref={dropdownRef}>
        {userName ? (
          <div className="profile-wrapper">
            <button 
              className={`user-badge-btn ${dropdownOpen ? 'active' : ''}`}
              onClick={() => setDropdownOpen(!dropdownOpen)}
            >
              <div className="user-avatar">
                {userName.charAt(0).toUpperCase()}
              </div>
              <span className="user-name">{userName}</span>
              <ChevronDown size={14} className={`chevron-icon ${dropdownOpen ? 'open' : ''}`} />
            </button>

            {dropdownOpen && (
              <div className="profile-dropdown animate-fade-in">
                <div className="dropdown-header">
                  <div className="header-info">
                    <span className="header-username">{userName}</span>
                    <span className="header-role-badge">
                      {userRole === 'teacher' ? 'Creator' : 'Student'}
                    </span>
                  </div>
                </div>
                <div className="dropdown-divider" />
                <button 
                  className="dropdown-item" 
                  onClick={() => handleDropdownItemClick('settings')}
                >
                  <Settings size={14} />
                  <span>Settings</span>
                </button>
                <div className="dropdown-divider" />
                <button 
                  className="dropdown-item logout-btn" 
                  onClick={() => {
                    setDropdownOpen(false);
                    onLogOut();
                  }}
                >
                  <LogOut size={14} />
                  <span>Log Out</span>
                </button>
              </div>
            )}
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

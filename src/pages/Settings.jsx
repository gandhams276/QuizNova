import React, { useState, useEffect } from 'react';
import { Save, User, Key, CheckCircle, RefreshCw, AlertTriangle, ShieldCheck, Eye, EyeOff, LogOut } from 'lucide-react';
import './Settings.css';

export default function Settings({ 
  userName, 
  setUserName, 
  userRole, 
  setUserRole, 
  theme, 
  setTheme,
  authToken,
  onLogOut
}) {
  const [name, setName] = useState(userName || '');
  const [role, setRole] = useState(userRole || 'student');
  
  const [profileSuccess, setProfileSuccess] = useState(false);

  useEffect(() => {
    setName(userName || '');
    setRole(userRole || 'student');
  }, [userName, userRole]);

  const handleProfileSave = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setUserName(name.trim());
    setUserRole(role);
    setProfileSuccess(true);
    setTimeout(() => setProfileSuccess(false), 2000);
  };

  const handleThemeChange = (newTheme) => {
    setTheme(newTheme);
    localStorage.setItem('quiznova_theme', newTheme);
    if (newTheme === 'space') {
      document.documentElement.removeAttribute('data-theme');
    } else {
      document.documentElement.setAttribute('data-theme', newTheme);
    }
  };

  const handleResetData = () => {
    if (window.confirm("WARNING: This will wipe all generated quizzes, grades, keys, and your profile from local storage. This action cannot be undone. Are you absolutely sure?")) {
      if (window.confirm("Double confirmation: Delete everything and restart QuizNova?")) {
        localStorage.clear();
        window.location.reload();
      }
    }
  };

  return (
    <div className="settings-container animate-fade-in">
      <h2 className="text-glow text-gradient" style={{ marginBottom: '8px' }}>Application Settings</h2>
      
      <div className="glass-card settings-card">
        <div className="settings-card-header">
          <h3>Interface Theme Selection</h3>
        </div>
        <div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '16px' }}>
            Choose a visual palette that aligns with your screen setup. Themes apply instantly across all dashboard cards.
          </p>
          <div className="theme-selector-group">
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <button 
                className={`theme-swatch space ${theme === 'space' ? 'active' : ''}`}
                onClick={() => handleThemeChange('space')}
                title="Deep Space Dark"
              />
              <span className="theme-desc">Deep Space</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <button 
                className={`theme-swatch sunset ${theme === 'sunset' ? 'active' : ''}`}
                onClick={() => handleThemeChange('sunset')}
                title="Sunset Glow"
              />
              <span className="theme-desc">Sunset Glow</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <button 
                className={`theme-swatch emerald ${theme === 'emerald' ? 'active' : ''}`}
                onClick={() => handleThemeChange('emerald')}
                title="Emerald Aurora"
              />
              <span className="theme-desc">Emerald</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <button 
                className={`theme-swatch light ${theme === 'light' ? 'active' : ''}`}
                onClick={() => handleThemeChange('light')}
                title="Snow Light Mode"
              />
              <span className="theme-desc">Snow Light</span>
            </div>
          </div>
        </div>
      </div>

      <form className="glass-card settings-card" onSubmit={handleProfileSave}>
        <div className="settings-card-header" style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <User size={18} className="text-glow" />
          <h3>User Profile Configuration</h3>
        </div>
        
        <div className="form-group">
          <label className="form-label" htmlFor="settingsName">Profile Nickname</label>
          <input 
            type="text" 
            className="form-input" 
            id="settingsName"
            value={name} 
            onChange={(e) => setName(e.target.value)}
            required
            maxLength={20}
          />
        </div>

        <div className="form-group">
          <label className="form-label">Active Default Portal Role</label>
          <select 
            className="form-select"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            disabled={!!authToken} // Lock role modification if logged into SQL DB, must relog to swap
          >
            <option value="student">Student / Test Taker</option>
            <option value="teacher">Teacher / Quiz Creator</option>
          </select>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          {profileSuccess ? (
            <span style={{ color: 'var(--color-success)', fontSize: '0.85rem', display: 'flex', gap: '6px', alignItems: 'center' }}>
              <CheckCircle size={16} /> Profile changes saved.
            </span>
          ) : <span />}

          <div style={{ display: 'flex', gap: '8px' }}>
            {authToken && (
              <button 
                type="button" 
                className="btn-secondary" 
                onClick={onLogOut}
                style={{ color: 'var(--color-danger)', borderColor: 'rgba(244,63,94,0.15)' }}
              >
                <LogOut size={16} />
                <span>Sign Out</span>
              </button>
            )}
            <button type="submit" className="btn-primary">
              <Save size={16} />
              <span>Save Profile</span>
            </button>
          </div>
        </div>
      </form>

      <div className="danger-zone animate-fade-in">
        <h4 className="danger-title">Delete All App Data</h4>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '16px', lineHeight: '1.4' }}>
          Clear the browser storage instance. This resets your nickname, clears all student submissions, active exams, and your API config keys.
        </p>
        <button 
          className="btn-secondary" 
          onClick={handleResetData}
          style={{ width: '100%', justifyContent: 'center', borderColor: 'rgba(244, 63, 94, 0.3)', color: 'var(--color-danger)' }}
        >
          <RefreshCw size={16} />
          <span>Wipe Local Storage Database</span>
        </button>
      </div>
    </div>
  );
}

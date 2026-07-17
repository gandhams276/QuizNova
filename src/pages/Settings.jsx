import React, { useState, useEffect } from 'react';
import { Save, User, Key, CheckCircle, RefreshCw, AlertTriangle, LogOut } from 'lucide-react';
import { changePassword, deleteAccount } from '../services/apiService';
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

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [passwordError, setPasswordError] = useState('');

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

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }

    if (newPassword.length < 6) {
      setPasswordError("New password must be at least 6 characters long.");
      return;
    }

    setPasswordLoading(true);
    try {
      await changePassword(currentPassword, newPassword);
      setPasswordSuccess("Password updated successfully!");
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      const serverMsg = err.response?.data?.message || "Failed to change password.";
      setPasswordError(serverMsg);
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (window.confirm("CRITICAL WARNING: This will permanently delete your account and ALL your generated quizzes, student submissions, and grades from the server. This action cannot be undone. Are you absolutely sure?")) {
      const confirmInput = window.prompt("Double confirmation: Type 'DELETE' in all caps to confirm deletion of your account.");
      if (confirmInput === 'DELETE') {
        try {
          await deleteAccount();
          alert("Your account has been successfully deleted.");
          onLogOut();
        } catch (err) {
          const serverMsg = err.response?.data?.message || "Failed to delete account.";
          alert(serverMsg);
        }
      } else {
        alert("Account deletion canceled (text did not match).");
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

      {authToken && (
        <form className="glass-card settings-card" onSubmit={handlePasswordChange}>
          <div className="settings-card-header" style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <Key size={18} className="text-glow" />
            <h3>Security & Password Settings</h3>
          </div>
          
          <div className="form-group">
            <label className="form-label" htmlFor="currentPassword">Current Password</label>
            <input 
              type="password" 
              className="form-input" 
              id="currentPassword"
              value={currentPassword} 
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="newPassword">New Password</label>
              <input 
                type="password" 
                className="form-input" 
                id="newPassword"
                value={newPassword} 
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="confirmPassword">Confirm New Password</label>
              <input 
                type="password" 
                className="form-input" 
                id="confirmPassword"
                value={confirmPassword} 
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
          </div>

          {passwordSuccess && (
            <p style={{ color: 'var(--color-success)', fontSize: '0.85rem', marginBottom: '16px', display: 'flex', gap: '6px', alignItems: 'center' }}>
              <CheckCircle size={16} /> <span>{passwordSuccess}</span>
            </p>
          )}

          {passwordError && (
            <p style={{ color: 'var(--color-danger)', fontSize: '0.85rem', marginBottom: '16px', display: 'flex', gap: '6px', alignItems: 'center' }}>
              <AlertTriangle size={16} /> <span>{passwordError}</span>
            </p>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn-primary" disabled={passwordLoading}>
              {passwordLoading ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      )}

      <div className="danger-zone animate-fade-in">
        <h4 className="danger-title">Danger Zone Actions</h4>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '16px', lineHeight: '1.4' }}>
          Clear the browser storage instance. This resets your nickname, clears all student submissions, active exams, and your API config keys.
        </p>
        <button 
          className="btn-secondary" 
          onClick={handleResetData}
          style={{ width: '100%', justifyContent: 'center', borderColor: 'rgba(244, 63, 94, 0.3)', color: 'var(--color-danger)', marginBottom: authToken ? '16px' : '0' }}
        >
          <RefreshCw size={16} />
          <span>Wipe Local Storage Database</span>
        </button>

        {authToken && (
          <>
            <div style={{ height: '1px', background: 'rgba(244, 63, 94, 0.15)', margin: '16px 0' }} />
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '16px', lineHeight: '1.4' }}>
              Permanently delete your profile, credentials, all created quizzes, and graded student submissions from the SQL server database.
            </p>
            <button 
              type="button"
              className="btn-secondary" 
              onClick={handleDeleteAccount}
              style={{ width: '100%', justifyContent: 'center', borderColor: 'var(--color-danger)', background: 'rgba(244, 63, 94, 0.05)', color: 'var(--color-danger)' }}
            >
              <AlertTriangle size={16} />
              <span>Delete Account Permanently</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
}

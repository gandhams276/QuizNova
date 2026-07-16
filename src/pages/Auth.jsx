import React, { useState } from 'react';
import { Mail, Lock, User, Shield, AlertTriangle, Key } from 'lucide-react';
import { authLogin, authSignup } from '../services/apiService';
import './Auth.css';

export default function Auth({ onAuthSuccess }) {
  const [mode, setMode] = useState('login'); // 'login' or 'signup'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student'); // 'student' or 'teacher'
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      let data;
      if (mode === 'signup') {
        data = await authSignup(name, email, password, role);
      } else {
        data = await authLogin(email, password);
      }

      onAuthSuccess(data.token, data.user);

    } catch (err) {
      console.error(err);
      const serverMsg = err.response?.data?.message;
      setErrorMsg(serverMsg || err.message || 'Failed to connect to backend server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container animate-fade-in">
      <div className="auth-header">
        <h2 className="text-gradient text-glow" style={{ fontSize: '2rem', marginBottom: '8px' }}>
          {mode === 'login' ? 'Sign In to QuizNova' : 'Create an Account'}
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          {mode === 'login' ? 'Welcome back! Enter credentials below.' : 'Sign up to build quizzes and track class grades.'}
        </p>
      </div>

      <div className="auth-toggle">
        <button 
          className={`auth-toggle-btn ${mode === 'login' ? 'active' : ''}`}
          onClick={() => { setMode('login'); setErrorMsg(''); }}
        >
          Sign In
        </button>
        <button 
          className={`auth-toggle-btn ${mode === 'signup' ? 'active' : ''}`}
          onClick={() => { setMode('signup'); setErrorMsg(''); }}
        >
          Register
        </button>
      </div>

      <form className="glass-card" onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {errorMsg && (
          <div className="auth-error animate-fade-in">
            <AlertTriangle size={16} style={{ flexShrink: 0 }} />
            <span>{errorMsg}</span>
          </div>
        )}

        {mode === 'signup' && (
          <div className="form-group animate-fade-in">
            <label className="form-label" htmlFor="authName">Full Name / Nickname</label>
            <div style={{ position: 'relative' }}>
              <User size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input 
                type="text"
                id="authName"
                className="form-input"
                placeholder="e.g. John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={{ width: '100%', paddingLeft: '40px' }}
                required={mode === 'signup'}
              />
            </div>
          </div>
        )}

        <div className="form-group">
          <label className="form-label" htmlFor="authEmail">Email Address</label>
          <div style={{ position: 'relative' }}>
            <Mail size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input 
              type="email"
              id="authEmail"
              className="form-input"
              placeholder="e.g. alex@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{ width: '100%', paddingLeft: '40px' }}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="authPassword">Password</label>
          <div style={{ position: 'relative' }}>
            <Lock size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input 
              type="password"
              id="authPassword"
              className="form-input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{ width: '100%', paddingLeft: '40px' }}
              required
            />
          </div>
        </div>

        {mode === 'signup' && (
          <div className="form-group animate-fade-in">
            <label className="form-label">Role Account Type</label>
            <div style={{ position: 'relative' }}>
              <Shield size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <select 
                className="form-select"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                style={{ width: '100%', paddingLeft: '40px' }}
              >
                <option value="student">Student / Test Taker</option>
                <option value="teacher">Teacher / Quiz Creator</option>
              </select>
            </div>
          </div>
        )}

        <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: '8px' }} disabled={loading}>
          {loading ? (
            <div style={{ width: '20px', height: '20px', border: '2px solid rgba(255,255,255,0.2)', borderLeftColor: '#fff', borderRadius: '50%', animation: 'spin 0.6s linear infinite' }} />
          ) : (
            <>
              <Key size={16} />
              <span>{mode === 'login' ? 'Sign In' : 'Register Account'}</span>
            </>
          )}
        </button>
      </form>

      <div className="auth-footer">
        {mode === 'login' ? (
          <span>
            Don't have an account yet? 
            <button onClick={() => { setMode('signup'); setErrorMsg(''); }}>Register here</button>
          </span>
        ) : (
          <span>
            Already have an account? 
            <button onClick={() => { setMode('login'); setErrorMsg(''); }}>Sign in here</button>
          </span>
        )}
      </div>
    </div>
  );
}

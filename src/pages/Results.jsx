import React from 'react';
import { CheckCircle2, XCircle, RotateCcw, Home, Layers, Clock, Award, Info } from 'lucide-react';
import './Results.css';

export default function Results({ quiz, score, results, timeSpent, onRetake, onGoHome, onGoDashboard }) {
  const isExcellent = score >= 80;
  const isPassing = score >= 50;

  const getGaugeClass = () => {
    if (isExcellent) return 'gauge-outer success';
    if (isPassing) return 'gauge-outer warning';
    return 'gauge-outer danger';
  };

  const getFeedbackMessage = () => {
    if (score === 100) return 'Perfect Score! Exceptional work!';
    if (isExcellent) return 'Mastery Achieved! Awesome job!';
    if (isPassing) return 'Good Effort! Keep practicing!';
    return 'Study Harder! Review explanations below.';
  };

  const totalQuestions = quiz.questions.length;
  const correctCount = results.filter(r => r.is_correct).length;
  const avgTimePerQ = Math.round(timeSpent / totalQuestions);

  return (
    <div className="results-container animate-fade-in">
      <div className="glass-card score-hero">
        <div className={getGaugeClass()}>
          <div className="gauge-value">{score}%</div>
        </div>

        <h2 className="gauge-title text-glow">{getFeedbackMessage()}</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', maxWidth: '500px' }}>
          You have completed the quiz <strong style={{ color: 'var(--text-main)' }}>"{quiz.title}"</strong>.
          Review your results and explanation breakdowns below.
        </p>

        <div className="stats-cards-row">
          <div className="stat-glow-card">
            <span className="stat-val" style={{ color: 'var(--color-primary)' }}>
              {correctCount} / {totalQuestions}
            </span>
            <span className="stat-lbl">Questions Correct</span>
          </div>
          <div className="stat-glow-card">
            <span className="stat-val" style={{ color: 'var(--color-secondary)' }}>
              {timeSpent}s
            </span>
            <span className="stat-lbl">Total Time</span>
          </div>
          <div className="stat-glow-card">
            <span className="stat-val" style={{ color: 'var(--color-accent)' }}>
              {avgTimePerQ}s
            </span>
            <span className="stat-lbl">Avg / Question</span>
          </div>
        </div>
      </div>

      <div className="results-actions">
        <button className="btn-primary" onClick={onRetake}>
          <RotateCcw size={16} />
          <span>Retake Quiz</span>
        </button>
        <button className="btn-secondary" onClick={onGoHome}>
          <Home size={16} />
          <span>Take Another</span>
        </button>
        <button className="btn-secondary" onClick={onGoDashboard}>
          <Layers size={16} />
          <span>Dashboard</span>
        </button>
      </div>

      <div>
        <h3 className="review-title">Review Questions</h3>
        <div className="review-list">
          {results.map((res, idx) => (
            <div 
              key={idx} 
              className="glass-card review-card animate-fade-in"
              style={{
                borderColor: res.is_correct ? 'rgba(16, 185, 129, 0.15)' : 'rgba(244, 63, 94, 0.15)'
              }}
            >
              <div className="review-header">
                {res.is_correct ? (
                  <CheckCircle2 className="review-badge-icon correct" size={24} />
                ) : (
                  <XCircle className="review-badge-icon incorrect" size={24} />
                )}
                <div>
                  <h4 style={{ fontSize: '1.1rem', fontWeight: '600', lineHeight: '1.4' }}>
                    {idx + 1}. {res.question}
                  </h4>
                </div>
              </div>

              <div className="review-options-grid">
                {res.options.map((option, oIdx) => {
                  const isSelected = res.selected_answer === option;
                  const isCorrectOption = res.correct_answer === option;
                  
                  let optionClass = 'review-option';
                  if (isCorrectOption) {
                    optionClass += ' correct';
                  } else if (isSelected) {
                    optionClass += ' incorrect';
                  }

                  return (
                    <div key={oIdx} className={optionClass}>
                      {option}
                    </div>
                  );
                })}
              </div>

              <div className="review-explanation">
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: '600', fontSize: '0.8rem', color: 'var(--color-primary)', marginBottom: '4px' }}>
                  <Info size={14} />
                  <span>EDUCATIONAL EXPLANATION</span>
                </div>
                <p>{res.explanation}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

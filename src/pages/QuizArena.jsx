import React, { useState, useEffect } from 'react';
import { AlertCircle, ArrowRight, Play, XCircle, Clock } from 'lucide-react';
import './QuizArena.css';

export default function QuizArena({ quiz, studentName, onSubmitResults, onQuit }) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [timeRemaining, setTimeRemaining] = useState(30);
  const [totalTimeSpent, setTotalTimeSpent] = useState(0);
  
  const currentQuestion = quiz.questions[currentIdx];
  const totalQuestions = quiz.questions.length;
  const progressPercent = ((currentIdx + 1) / totalQuestions) * 100;

  useEffect(() => {
    const timer = setInterval(() => {
      setTotalTimeSpent(t => t + 1);
      setTimeRemaining(r => {
        if (r <= 1) {
          handleNext(true); // force next question when time is up
          return 30;
        }
        return r - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [currentIdx]);

  const handleOptionSelect = (optionIdx) => {
    setSelectedAnswers({
      ...selectedAnswers,
      [currentIdx]: optionIdx
    });
  };

  const handleNext = (isAuto = false) => {
    const isLast = currentIdx === totalQuestions - 1;

    if (isLast) {
      submitQuiz();
    } else {
      setCurrentIdx(currentIdx + 1);
      setTimeRemaining(30);
    }
  };

  const handleQuitConfirm = () => {
    if (window.confirm("Are you sure you want to quit? Your current quiz progress will be lost!")) {
      onQuit();
    }
  };

  const submitQuiz = () => {
    let correctCount = 0;
    const results = quiz.questions.map((q, idx) => {
      const selectedIdx = selectedAnswers[idx];
      const isCorrect = selectedIdx === q.correct_answer;
      
      if (isCorrect) correctCount++;

      return {
        question: q.question,
        options: q.options,
        selected_answer: selectedIdx !== undefined ? q.options[selectedIdx] : 'No answer selected (Timed out)',
        correct_answer: q.options[q.correct_answer],
        is_correct: isCorrect,
        explanation: q.explanation
      };
    });

    const scorePercentage = Math.round((correctCount / totalQuestions) * 100);
    
    onSubmitResults(quiz.code, scorePercentage, results, totalTimeSpent);
  };

  const getTimerClass = () => {
    if (timeRemaining <= 7) return 'timer-badge danger';
    if (timeRemaining <= 15) return 'timer-badge warning';
    return 'timer-badge';
  };

  return (
    <div className="arena-container animate-fade-in">
      <div className="arena-header">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: '700', letterSpacing: '0.05em' }}>
            Taking Quiz
          </span>
          <h2 style={{ fontSize: '1.4rem' }}>{quiz.title}</h2>
        </div>
        <button className="btn-secondary" onClick={handleQuitConfirm} style={{ padding: '8px 16px', color: 'var(--color-danger)', borderColor: 'rgba(244,63,94,0.2)' }}>
          <XCircle size={16} />
          <span>Exit Test</span>
        </button>
      </div>

      <div className="progress-container">
        <div className="progress-bar" style={{ width: `${progressPercent}%` }}></div>
      </div>

      <div className="glass-card arena-card animate-fade-in" key={currentIdx}>
        <div className="question-row">
          <h3 className="question-text">
            {currentIdx + 1}. {currentQuestion.question}
          </h3>
          
          <div className={getTimerClass()}>
            <span>{timeRemaining}</span>
            <span className="timer-label">sec</span>
          </div>
        </div>

        <div className="options-list">
          {currentQuestion.options.map((option, idx) => {
            const isSelected = selectedAnswers[currentIdx] === idx;
            const letterBadge = option.charAt(0);
            const optionText = option.replace(/^[A-D]\.\s*/, '');

            return (
              <button
                key={idx}
                className={`option-button ${isSelected ? 'selected' : ''}`}
                onClick={() => handleOptionSelect(idx)}
              >
                <div className="option-badge">{letterBadge}</div>
                <div style={{ flex: 1 }}>{optionText}</div>
              </button>
            );
          })}
        </div>

        <div className="arena-footer">
          <div className="quiz-info-block">
            <span>Question {currentIdx + 1} of {totalQuestions}</span>
            <span>Test-taker: <strong style={{ color: '#ffffff' }}>{studentName}</strong></span>
          </div>

          <button 
            className="btn-primary"
            onClick={() => handleNext(false)}
          >
            <span>{currentIdx === totalQuestions - 1 ? 'Finish & Submit' : 'Next Question'}</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}

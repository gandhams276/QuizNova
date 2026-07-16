import React, { useState, useEffect, useRef } from 'react';
import { 
  Upload, Sparkles, FileText, CheckCircle, Clipboard, Trash2, Play, 
  Users, AlertTriangle, Award, Clock, Calendar 
} from 'lucide-react';
import { generateLocalQuiz } from '../utils/localGenerator';
import { createQuiz, deleteQuiz, getQuizSubmissions, generateQuizOnline } from '../services/apiService';
import './Dashboard.css';

export default function Dashboard({ 
  userName, 
  quizzes, 
  setQuizzes, 
  submissions, 
  setSubmissions, 
  onStartQuiz, 
  setActivePage,
  authToken
}) {
  const [activeTab, setActiveTab] = useState('create');
  const [sourceType, setSourceType] = useState('document'); // 'document' or 'topic'
  const [topic, setTopic] = useState('');
  const [documentText, setDocumentText] = useState('');
  const [fileName, setFileName] = useState('');
  const [quizTitle, setQuizTitle] = useState('');
  const [numQuestions, setNumQuestions] = useState(5);
  const [difficulty, setDifficulty] = useState('medium');
  const [generatorMode, setGeneratorMode] = useState('local'); // 'local' or 'gemini'
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [selectedSubQuiz, setSelectedSubQuiz] = useState('');
  const [copiedCode, setCopiedCode] = useState('');

  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!selectedSubQuiz) return;

    const fetchSubmissions = async () => {
      try {
        const data = await getQuizSubmissions(selectedSubQuiz);
        setSubmissions(data);
      } catch (err) {
        console.error("Failed to load submissions for selected quiz:", err);
      }
    };

    fetchSubmissions();
  }, [selectedSubQuiz, setSubmissions]);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setFileName(file.name);
    setErrorMsg('');
    setSuccessMsg('');
    setLoading(true);

    if (file.name.toLowerCase().endsWith('.pdf')) {
      const reader = new FileReader();
      reader.onload = async (event) => {
        try {
          const arrayBuffer = event.target.result;
          const pdfjsLib = window['pdfjs-dist/build/pdf'] || window.pdfjsLib;
          if (!pdfjsLib) {
            throw new Error("PDF parsing library failed to load. Please check your internet connection.");
          }
          pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.worker.min.js';

          const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
          let extractedText = '';
          for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            const pageText = textContent.items.map(item => item.str).join(' ');
            extractedText += pageText + '\n';
          }

          if (!extractedText.trim()) {
            throw new Error("No readable text found in this PDF (it might be a scanned image PDF).");
          }

          setDocumentText(extractedText);
          setSuccessMsg(`PDF document loaded successfully (${pdf.numPages} pages, ${extractedText.length} characters).`);
          setLoading(false);
        } catch (err) {
          setErrorMsg(err.message || "Failed to extract text from PDF.");
          setFileName('');
          setLoading(false);
        }
      };

      reader.onerror = () => {
        setErrorMsg("Failed to read PDF file.");
        setFileName('');
        setLoading(false);
      };

      reader.readAsArrayBuffer(file);
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target.result;
      if (file.name.endsWith('.json')) {
        try {
          const parsed = JSON.parse(text);
          if (parsed.questions && Array.isArray(parsed.questions)) {
            setDocumentText(text);
            setSuccessMsg(`Quiz JSON configuration loaded successfully (${parsed.questions.length} questions).`);
            if (parsed.subject && !quizTitle) {
              setQuizTitle(parsed.subject);
            }
            setLoading(false);
            return;
          }
        } catch (e) {
          // Fallback to reading as raw text
        }
      }

      setDocumentText(text);
      setSuccessMsg(`Text document loaded successfully (${text.length} characters).`);
      setLoading(false);
    };

    reader.onerror = () => {
      setErrorMsg("Failed to read file. Make sure it is a readable text format.");
      setFileName('');
      setLoading(false);
    };

    reader.readAsText(file);
  };

  const handleCreateQuiz = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    const sourceData = sourceType === 'document' ? documentText : topic;
    if (sourceType === 'document' && !documentText) {
      setErrorMsg("Please upload a text file first.");
      setLoading(false);
      return;
    }
    if (sourceType === 'topic' && !topic.trim()) {
      setErrorMsg("Please enter a topic of interest.");
      setLoading(false);
      return;
    }

    try {
      let generatedQuiz = null;

      if (sourceType === 'document' && fileName.endsWith('.json')) {
        try {
          const parsed = JSON.parse(documentText);
          if (parsed.questions && Array.isArray(parsed.questions)) {
            generatedQuiz = parsed;
          }
        } catch (err) {}
      }

      if (!generatedQuiz) {
        if (generatorMode === 'gemini') {
          generatedQuiz = await generateQuizOnline(
            sourceType, 
            sourceData, 
            numQuestions, 
            difficulty
          );
        } else {
          generatedQuiz = generateLocalQuiz(
            sourceType, 
            sourceData, 
            quizTitle, 
            numQuestions, 
            difficulty
          );
        }
      }

      const title = quizTitle || generatedQuiz.subject || (sourceType === 'topic' ? topic : 'Document Quiz');
      const subject = generatedQuiz.subject || 'Custom Quiz';
      const description = generatedQuiz.description || 'Custom generated study quiz.';
      const questions = generatedQuiz.questions;

      const data = await createQuiz(title, subject, description, difficulty, questions);

      setQuizzes([data.quiz, ...quizzes]);

      setTopic('');
      setDocumentText('');
      setFileName('');
      setQuizTitle('');
      setSuccessMsg(`Success! Quiz "${data.quiz.title}" created with Access Code: ${data.quiz.code}`);
      
      setActiveTab('list');
      setSelectedSubQuiz(data.quiz.code);

    } catch (err) {
      console.error(err);
      const serverMsg = err.response?.data?.message;
      setErrorMsg(serverMsg || err.message || "An unexpected error occurred during generation.");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(''), 2000);
  };

  const handleDeleteQuiz = async (code) => {
    if (window.confirm("Are you sure you want to delete this quiz? All submissions for this quiz will also be deleted from database.")) {
      try {
        await deleteQuiz(code);
        const updated = quizzes.filter(q => q.code !== code);
        setQuizzes(updated);

        if (selectedSubQuiz === code) {
          setSelectedSubQuiz('');
          setSubmissions([]);
        }
      } catch (err) {
        console.error("Failed to connect to backend for quiz delete:", err);
        const serverMsg = err.response?.data?.message;
        alert(serverMsg || "Failed to delete quiz.");
      }
    }
  };

  return (
    <div className="dashboard-container animate-fade-in">
      <div className="dashboard-header">
        <h2 className="text-glow text-gradient">Creator Portal</h2>
        <div className="dashboard-tabs">
          <button 
            className={`dash-tab ${activeTab === 'create' ? 'active' : ''}`}
            onClick={() => setActiveTab('create')}
          >
            Create New Quiz
          </button>
          <button 
            className={`dash-tab ${activeTab === 'list' ? 'active' : ''}`}
            onClick={() => setActiveTab('list')}
          >
            My Quizzes & Grades
          </button>
        </div>
      </div>

      {activeTab === 'create' ? (
        <div className="creator-grid">
          <form className="glass-card animate-fade-in" onSubmit={handleCreateQuiz}>
            <h3 style={{ marginBottom: '20px' }}>Setup Generation Details</h3>

            <label className="form-label">Select Source Input Type</label>
            <div className="creation-type-selector" style={{ marginBottom: '12px' }}>
              <button 
                type="button"
                className={`type-btn ${sourceType === 'document' ? 'active' : ''}`}
                onClick={() => {
                  setSourceType('document');
                  setErrorMsg('');
                  fileInputRef.current.click();
                }}
                style={{ position: 'relative' }}
              >
                <Upload size={20} />
                <span>{fileName ? `File: ${fileName}` : "Upload Document"}</span>
              </button>
              <button 
                type="button"
                className={`type-btn ${sourceType === 'topic' ? 'active' : ''}`}
                onClick={() => { setSourceType('topic'); setErrorMsg(''); }}
              >
                <Sparkles size={20} />
                <span>Topic Prompt</span>
              </button>
            </div>

            <input 
              type="file" 
              ref={fileInputRef} 
              style={{ display: 'none' }} 
              accept=".txt,.md,.json,.pdf" 
              onChange={handleFileUpload}
            />

            {sourceType === 'document' && fileName && (
              <div className="file-info animate-fade-in" style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '4px', marginBottom: '16px' }}>
                <CheckCircle size={16} style={{ color: 'var(--color-success)' }} />
                <span style={{ fontSize: '0.9rem', color: 'var(--text-main)' }}>
                  Active File: <strong>{fileName}</strong>
                </span>
                <button 
                  type="button"
                  onClick={() => { setFileName(''); setDocumentText(''); }}
                  style={{ background: 'none', border: 'none', color: 'var(--color-danger)', fontSize: '0.8rem', cursor: 'pointer', textDecoration: 'underline', padding: 0 }}
                >
                  Clear
                </button>
              </div>
            )}

            {sourceType === 'document' && !fileName && (
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '4px', marginBottom: '16px' }}>
                No document loaded. Click the <strong>Upload Document</strong> button above to select your file (.pdf, .txt, .json).
              </p>
            )}

            {sourceType === 'topic' && (
              <div className="form-group animate-fade-in" style={{ marginTop: '4px' }}>
                <label className="form-label" htmlFor="topic">Topic of Interest</label>
                <input 
                  className="form-input"
                  type="text"
                  id="topic"
                  placeholder="e.g. History of Rome, Photosynthesis, Javascript ES6 Features"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  required={sourceType === 'topic'}
                />
              </div>
            )}

            <div className="form-group">
              <label className="form-label" htmlFor="quizTitle">Quiz Name / Title (Optional)</label>
              <input 
                className="form-input"
                type="text"
                id="quizTitle"
                placeholder="e.g. Science Midterm Chapter 1"
                value={quizTitle}
                onChange={(e) => setQuizTitle(e.target.value)}
              />
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="numQuestions">Number of Questions ({numQuestions})</label>
                <input 
                  type="range"
                  id="numQuestions"
                  min="3"
                  max="15"
                  value={numQuestions}
                  onChange={(e) => setNumQuestions(parseInt(e.target.value))}
                  style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.1)', outline: 'none', borderRadius: '3px' }}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="difficulty">Difficulty Level</label>
                <select 
                  className="form-select"
                  id="difficulty"
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                >
                  <option value="easy">Easy (Conceptual)</option>
                  <option value="medium">Medium (Analytical)</option>
                  <option value="hard">Hard (Deep Theory)</option>
                </select>
              </div>
            </div>

            <div className="form-group" style={{ marginTop: '10px' }}>
              <label className="form-label">Quiz Generator Engine</label>
              <div className="creation-type-selector" style={{ gridTemplateColumns: '1fr 1fr', marginBottom: '8px' }}>
                <button 
                  type="button"
                  className={`type-btn ${generatorMode === 'local' ? 'active' : ''}`}
                  onClick={() => setGeneratorMode('local')}
                  style={{ padding: '10px 16px', fontSize: '0.9rem' }}
                >
                  Mock AI (Local/Free)
                </button>
                <button 
                  type="button"
                  className={`type-btn ${generatorMode === 'gemini' ? 'active' : ''}`}
                  onClick={() => setGeneratorMode('gemini')}
                  style={{ padding: '10px 16px', fontSize: '0.9rem' }}
                >
                  Gemini AI
                </button>
              </div>
            </div>

            {errorMsg && (
              <p style={{ color: 'var(--color-danger)', fontSize: '0.9rem', marginBottom: '16px', display: 'flex', gap: '6px', alignItems: 'center' }}>
                <AlertTriangle size={16} />
                <span>{errorMsg}</span>
              </p>
            )}

            {successMsg && (
              <p style={{ color: 'var(--color-success)', fontSize: '0.9rem', marginBottom: '16px', display: 'flex', gap: '6px', alignItems: 'center' }}>
                <CheckCircle size={16} />
                <span>{successMsg}</span>
              </p>
            )}

            {loading ? (
              <div className="loader-overlay">
                <div className="spinner"></div>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                  Synthesizing education questions and packaging options...
                </p>
              </div>
            ) : (
              <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: '10px' }}>
                <Sparkles size={18} />
                <span>Create Exam Card</span>
              </button>
            )}
          </form>

          <div className="glass-card" style={{ height: 'fit-content' }}>
            <h3 style={{ marginBottom: '16px' }}>Instructions</h3>
            <ul style={{ paddingLeft: '20px', color: 'var(--text-muted)', fontSize: '0.9rem', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <li>
                <strong>Document Upload:</strong> You can upload any text file (`.txt`, `.md`). The offline generator parses the sentence structures to extract key-value facts for questions.
              </li>
              <li>
                <strong>Gemini AI Engine:</strong> If enabled, the app reaches directly to Google's official endpoints using client-side SDK. This generates high-quality quizzes matching professional study guide structures.
              </li>
              <li>
                <strong>Access Codes:</strong> Every quiz generated receives an unique 6-digit access code. Share this code with students or peers. They can paste this code on the landing page to start.
              </li>
              <li>
                <strong>Submissions:</strong> Student scores, completion times, and date histories are saved in the database and are visible in the "Grades" tab.
              </li>
            </ul>
          </div>
        </div>
      ) : (
        <div className="creator-grid">
          <div className="quiz-list">
            <h3 style={{ marginBottom: '10px' }}>Active Classroom Quizzes</h3>
            {quizzes.length === 0 ? (
              <div className="glass-card text-center" style={{ padding: '40px', color: 'var(--text-muted)' }}>
                No classroom quizzes created yet. Navigate to "Create New Quiz" to generate one.
              </div>
            ) : (
              quizzes.map((quiz) => (
                <div 
                  key={quiz.code} 
                  className={`glass-card quiz-card ${selectedSubQuiz === quiz.code ? 'active' : ''}`}
                  style={{ 
                    cursor: 'pointer',
                    borderColor: selectedSubQuiz === quiz.code ? 'var(--color-primary)' : 'var(--border-glass)',
                    background: selectedSubQuiz === quiz.code ? 'rgba(99, 102, 241, 0.05)' : 'var(--bg-card)'
                  }}
                  onClick={() => setSelectedSubQuiz(quiz.code)}
                >
                  <div className="quiz-meta">
                    <span className="quiz-code-badge">{quiz.code}</span>
                    <h4 style={{ fontSize: '1.1rem', margin: '4px 0' }}>{quiz.title}</h4>
                    <div style={{ display: 'flex', gap: '12px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Award size={12} /> {quiz.difficulty.toUpperCase()}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Clock size={12} /> {quiz.questions.length} Qs
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Calendar size={12} /> {quiz.date}
                      </span>
                    </div>
                  </div>

                  <div className="quiz-actions" onClick={(e) => e.stopPropagation()}>
                    <button 
                      className="btn-secondary" 
                      onClick={() => copyToClipboard(quiz.code)}
                      style={{ padding: '8px 12px', fontSize: '0.85rem' }}
                      title="Copy Join Code"
                    >
                      <Clipboard size={14} />
                      <span>{copiedCode === quiz.code ? 'Copied!' : 'Code'}</span>
                    </button>
                    <button 
                      className="btn-primary"
                      onClick={() => onStartQuiz(quiz)}
                      style={{ padding: '8px 12px', fontSize: '0.85rem', boxShadow: 'none' }}
                    >
                      <Play size={14} />
                      <span>Test</span>
                    </button>
                    <button 
                      className="btn-secondary"
                      onClick={() => handleDeleteQuiz(quiz.code)}
                      style={{ padding: '8px 8px', borderColor: 'rgba(244,63,94,0.2)', color: 'var(--color-danger)' }}
                      title="Delete Quiz"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="subs-section">
            <h3 style={{ marginBottom: '10px' }}>
              Student Grades {selectedSubQuiz && `(Code: ${selectedSubQuiz})`}
            </h3>
            <div className="glass-card" style={{ padding: '24px' }}>
              {!selectedSubQuiz ? (
                <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '40px' }}>
                  Select an active quiz card on the left to review student test submissions and average scores.
                </div>
              ) : (
                <div className="animate-fade-in">
                  <div style={{ display: 'flex', gap: '16px', marginBottom: '20px', alignItems: 'center' }}>
                    <div style={{ flex: 1 }}>
                      <h4 style={{ fontSize: '1.05rem' }}>
                        {quizzes.find(q => q.code === selectedSubQuiz)?.title}
                      </h4>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                        Average Score: {
                          submissions.length > 0 
                            ? Math.round(submissions.reduce((acc, curr) => acc + curr.score, 0) / submissions.length * 100) / 100
                            : 0
                        }% ({submissions.length} attempts)
                      </p>
                    </div>
                  </div>

                  <div className="subs-table-wrapper">
                    {submissions.length === 0 ? (
                      <div className="subs-empty">
                        No submissions yet. Share code <strong style={{ color: 'var(--color-secondary)' }}>{selectedSubQuiz}</strong> with students.
                      </div>
                    ) : (
                      <table className="subs-table">
                        <thead>
                          <tr>
                            <th>Student</th>
                            <th>Grade %</th>
                            <th>Time Spent</th>
                            <th>Submitted At</th>
                          </tr>
                        </thead>
                        <tbody>
                          {submissions.map((sub, i) => (
                            <tr key={i} className="animate-fade-in">
                              <td style={{ fontWeight: '600' }}>{sub.studentName}</td>
                              <td>
                                <span style={{ 
                                  color: sub.score >= 80 ? 'var(--color-success)' : sub.score >= 50 ? 'var(--color-warning)' : 'var(--color-danger)',
                                  fontWeight: '700'
                                }}>
                                  {sub.score}%
                                </span>
                              </td>
                              <td>{sub.timeSpent}s</td>
                              <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{sub.date}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

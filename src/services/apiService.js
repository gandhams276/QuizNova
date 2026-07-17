import api from './api';

/**
 * Account Registration API
 */
export async function authSignup(username, email, password, role) {
  const response = await api.post('/auth/signup', { username, email, password, role });
  return response.data;
}

/**
 * Account Log In API
 */
export async function authLogin(email, password) {
  const response = await api.post('/auth/login', { email, password });
  return response.data;
}

/**
 * Fetch all quizzes created by active user
 */
export async function getQuizzes() {
  const response = await api.get('/quizzes');
  return response.data;
}

/**
 * Create a new quiz record in the database
 */
export async function createQuiz(title, subject, description, difficulty, questions) {
  const response = await api.post('/quizzes', { title, subject, description, difficulty, questions });
  return response.data;
}

/**
 * Public endpoint to fetch details of a quiz by code
 */
export async function getQuizByCode(code) {
  const response = await api.get(`/quizzes/${code}`);
  return response.data;
}

/**
 * Delete a quiz card by code
 */
export async function deleteQuiz(code) {
  const response = await api.delete(`/quizzes/${code}`);
  return response.data;
}

/**
 * Register student score and results payload
 */
export async function submitQuizScore(code, studentName, score, timeSpent, results) {
  const response = await api.post(`/quizzes/${code}/submit`, {
    studentName,
    score,
    timeSpent,
    results
  });
  return response.data;
}

/**
 * Secure grades listing endpoint for creators
 */
export async function getQuizSubmissions(code) {
  const response = await api.get(`/quizzes/${code}/submissions`);
  return response.data;
}

/**
 * Request online quiz content generation from server (uses shared Gemini API key)
 */
export async function generateQuizOnline(sourceType, sourceData, numQuestions, difficulty) {
  const response = await api.post('/quizzes/generate', {
    sourceType,
    sourceData,
    numQuestions,
  });
  return response.data;
}

/**
 * Permanently delete the logged in user's account
 */
export async function deleteAccount() {
  const response = await api.delete('/users/me');
  return response.data;
}

/**
 * Change the logged in user's password
 */
export async function changePassword(currentPassword, newPassword) {
  const response = await api.put('/users/me/password', { currentPassword, newPassword });
  return response.data;
}

/**
 * Reset a forgotten password using the user's email
 */
export async function forgotPassword(email, newPassword) {
  const response = await api.post('/auth/forgot-password', { email, newPassword });
  return response.data;
}


import { GoogleGenerativeAI } from '@google/generative-ai';

/**
 * Generates a quiz using the Google Gemini API client-side.
 * 
 * @param {string} apiKey - The user's Gemini API key.
 * @param {string} sourceType - Either 'topic' or 'document'.
 * @param {string} sourceData - The topic string or the document text content.
 * @param {string} title - The optional quiz name/title.
 * @param {number} numQuestions - Number of questions (default 5).
 * @param {string} difficulty - Difficulty level ('easy', 'medium', 'hard').
 * @returns {Promise<Object>} The generated quiz JSON object.
 */
export async function generateGeminiQuiz(apiKey, sourceType, sourceData, title, numQuestions = 5, difficulty = 'easy') {
  if (!apiKey) {
    throw new Error("Gemini API key is required. Please set it in Settings.");
  }

  // Initialize the Gen AI SDK
  const genAI = new GoogleGenerativeAI(apiKey);
  
  const systemInstruction = `You are a professional educational Quiz Developer who writes multiple choice tests for students.
Your output must be a single, valid JSON object containing a quiz on the specified topic or document.
You must strictly comply with the following JSON structure:
{
  "subject": "The quiz subject name (string)",
  "description": "Brief description of the quiz coverage (string)",
  "questions": [
    {
      "question": "The question text, clear and concise (string)",
      "options": [
        "A. First choice",
        "B. Second choice",
        "C. Third choice",
        "D. Fourth choice"
      ],
      "correct_answer": 0, // Integer (0 to 3) representing the index of the correct option
      "explanation": "A clear, educational explanation explaining why the correct choice is right and other choices are wrong (string)"
    }
  ]
}
Each question must have exactly 4 options. Option strings must start with 'A. ', 'B. ', 'C. ', and 'D. '.
The difficulty of questions must be appropriate for a '${difficulty}' level.
Create exactly ${numQuestions} questions. Ensure the options are randomized and options contain only one clear correct answer.`;

  const model = genAI.getGenerativeModel({
    model: 'gemini-1.5-flash',
    systemInstruction: systemInstruction,
    generationConfig: {
      responseMimeType: "application/json",
      temperature: 0.7,
      maxOutputTokens: 4000
    }
  });

  let prompt = "";
  if (sourceType === 'document') {
    prompt = `Please generate a quiz with exactly ${numQuestions} questions at a '${difficulty}' difficulty level based on the following text content.
Title of the Quiz: ${title || 'Document Quiz'}

--- UPLOADED DOCUMENT TEXT START ---
${sourceData}
--- UPLOADED DOCUMENT TEXT END ---`;
  } else {
    prompt = `Please generate a quiz with exactly ${numQuestions} questions at a '${difficulty}' difficulty level on the following topic of interest.
Topic: ${sourceData}
Title of the Quiz: ${title || `${sourceData} Quiz`}`;
  }

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const responseText = response.text();
    if (!responseText) {
      throw new Error("Received empty response from Gemini API.");
    }

    const quizData = JSON.parse(responseText.trim());

    // Basic structure validation
    if (!quizData.subject) {
      quizData.subject = title || (sourceType === 'document' ? 'Document Quiz' : sourceData);
    }
    if (!quizData.questions || !Array.isArray(quizData.questions)) {
      throw new Error("Gemini did not return questions in an array format.");
    }

    // Ensure proper formats
    quizData.questions = quizData.questions.map((q, i) => {
      let correct = typeof q.correct_answer === 'number' ? q.correct_answer : 0;
      if (correct < 0 || correct > 3) correct = 0;

      let opts = q.options;
      if (!Array.isArray(opts) || opts.length !== 4) {
        opts = [
          "A. Default Option 1",
          "B. Default Option 2",
          "C. Default Option 3",
          "D. Default Option 4"
        ];
      }

      // Ensure A. B. C. D. prefixes
      const prefixes = ['A. ', 'B. ', 'C. ', 'D. '];
      opts = opts.map((opt, oIdx) => {
        const clean = opt.replace(/^[A-D]\.\s*/, '');
        return `${prefixes[oIdx]}${clean}`;
      });

      return {
        question: q.question || `Question ${i + 1}`,
        options: opts,
        correct_answer: correct,
        explanation: q.explanation || "Correct answer selected by AI model."
      };
    });

    return quizData;

  } catch (error) {
    console.error("Gemini Generation Error:", error);
    throw new Error(`Failed to generate quiz with Gemini: ${error.message}`);
  }
}

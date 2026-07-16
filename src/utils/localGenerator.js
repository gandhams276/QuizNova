// Local Fallback Quiz Generator for QuizNova
// Generates quizzes using local question banks or parses text files for key-value terms client-side

const PRESET_TOPICS = {
  space: {
    subject: "Cosmology and Space Exploration",
    description: "Explore the mysteries of our solar system, distant stars, and the history of space travel.",
    questions: [
      {
        question: "Which planet in our solar system is known for its massive rings made of ice and rock dust?",
        options: ["A. Jupiter", "B. Saturn", "C. Uranus", "D. Neptune"],
        correct_answer: 1,
        explanation: "Saturn has the most extensive and visible ring system in our solar system, composed primarily of ice particles and rocky debris."
      },
      {
        question: "What is the approximate age of the universe according to modern cosmological models?",
        options: ["A. 4.5 billion years", "B. 10 billion years", "C. 13.8 billion years", "D. 20 billion years"],
        correct_answer: 2,
        explanation: "Measurements by the Planck satellite and other missions estimate the age of the universe to be approximately 13.8 billion years."
      },
      {
        question: "Which mission successfully landed the first humans on the Moon in 1969?",
        options: ["A. Apollo 8", "B. Apollo 11", "C. Apollo 13", "D. Gemini 4"],
        correct_answer: 1,
        explanation: "Apollo 11 landed Neil Armstrong and Buzz Aldrin on the Moon on July 20, 1969."
      },
      {
        question: "What type of celestial object is a 'neutron star'?",
        options: [
          "A. A young star composed mainly of hydrogen",
          "B. The collapsed core of a massive supergiant star",
          "C. A gaseous planet that failed to ignite nuclear fusion",
          "D. An asteroid that has entered a planetary orbit"
        ],
        correct_answer: 1,
        explanation: "Neutron stars are the extremely dense collapsed remnants of massive stars that exploded as supernovae."
      },
      {
        question: "Which space telescope was launched in December 2021 to observe the universe in infrared light?",
        options: ["A. Hubble Space Telescope", "B. Kepler Space Telescope", "C. James Webb Space Telescope", "D. Spitzer Space Telescope"],
        correct_answer: 2,
        explanation: "The James Webb Space Telescope (JWST) was launched on December 25, 2021, and is designed to detect faint infrared radiation from the early universe."
      }
    ]
  },
  history: {
    subject: "World History & Turning Points",
    description: "A quiz covering historical events, empires, and figures that shaped human civilization.",
    questions: [
      {
        question: "Who was the first Emperor of the Roman Empire, ruling from 27 BC until his death in AD 14?",
        options: ["A. Julius Caesar", "B. Nero", "C. Augustus", "D. Marcus Aurelius"],
        correct_answer: 2,
        explanation: "Augustus (originally Octavian) founded the Roman Empire and was its first emperor, leading the transition from Roman Republic to Empire."
      },
      {
        question: "In what year did the Eastern Roman Empire (Byzantium) fall with the capture of Constantinople?",
        options: ["A. 1066", "B. 1215", "C. 1453", "D. 1492"],
        correct_answer: 2,
        explanation: "Constantinople fell to the Ottoman Empire under Sultan Mehmed II on May 29, 1453, ending the Byzantine Empire."
      },
      {
        question: "Which document, signed by King John of England in 1215, established the principle that everyone is subject to the law?",
        options: ["A. The Bill of Rights", "B. The Magna Carta", "C. The Declaration of Independence", "D. The Treaty of Versailles"],
        correct_answer: 1,
        explanation: "The Magna Carta ('Great Charter') was signed in 1215 and set critical precedents for constitutional governance and individual rights."
      },
      {
        question: "The ancient library of Alexandria, one of the largest libraries of the ancient world, was located in which modern country?",
        options: ["A. Greece", "B. Italy", "C. Egypt", "D. Turkey"],
        correct_answer: 2,
        explanation: "The Library of Alexandria was a famous intellectual hub located in Alexandria, Egypt."
      },
      {
        question: "Who is credited with inventing the movable-type printing press in Europe around 1440?",
        options: ["A. Leonardo da Vinci", "B. Johannes Gutenberg", "C. Galileo Galilei", "D. Isaac Newton"],
        correct_answer: 1,
        explanation: "Johannes Gutenberg's development of movable metal type printing revolutionized the spread of information in Renaissance Europe."
      }
    ]
  },
  science: {
    subject: "General Sciences & Physics",
    description: "Test your understanding of chemistry, biological processes, and the fundamental laws of physics.",
    questions: [
      {
        question: "What is the chemical formula for common table salt?",
        options: ["A. H2O", "B. NaCl", "C. CO2", "D. C6H12O6"],
        correct_answer: 1,
        explanation: "Table salt is Sodium Chloride, which has the chemical formula NaCl."
      },
      {
        question: "Which organelle is widely referred to as the 'powerhouse of the cell' due to its role in ATP production?",
        options: ["A. Nucleus", "B. Ribosome", "C. Mitochondrion", "D. Golgi Apparatus"],
        correct_answer: 2,
        explanation: "Mitochondria generate most of the cell's chemical energy in the form of adenosine triphosphate (ATP)."
      },
      {
        question: "Which fundamental force keeps planets in orbit around the Sun?",
        options: ["A. Electromagnetic force", "B. Weak nuclear force", "C. Strong nuclear force", "D. Gravitational force"],
        correct_answer: 3,
        explanation: "Gravity is the attractive force acting between massive bodies, keeping planets locked in orbits around stars."
      },
      {
        question: "What is the speed of light in a vacuum, rounded to the nearest integer metric unit?",
        options: ["A. 150,000 km/s", "B. 300,000 km/s", "C. 500,000 km/s", "D. 1,000,000 km/s"],
        correct_answer: 1,
        explanation: "The speed of light in vacuum is approximately 299,792 kilometers per second (or 300,000 km/s)."
      },
      {
        question: "Which gas makes up the largest percentage of Earth's atmosphere?",
        options: ["A. Oxygen", "B. Carbon Dioxide", "C. Nitrogen", "D. Argon"],
        correct_answer: 2,
        explanation: "Nitrogen makes up approximately 78% of the Earth's atmosphere, followed by oxygen at 21%."
      }
    ]
  }
};

function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Extracts key sentences or terms from document text and generates multiple choice questions locally.
 */
function parseTextToQuiz(text, quizTitle, numQuestions, difficulty) {
  // Normalize text, split into sentences
  const cleanText = text.replace(/\s+/g, ' ');
  const sentences = cleanText.split(/[.!?]+/).map(s => s.trim()).filter(s => s.length > 25);

  const questions = [];

  // Try to find definitions or key facts
  // e.g. "X is a Y", "X refers to Y", "X defines Y", "X was created in Y"
  const patterns = [
    { regex: /\b([a-zA-Z\s]{3,25})\b\s+is\s+(?:a|an|the)\s+([^.]+)/i, score: 5 },
    { regex: /\b([a-zA-Z\s]{3,25})\b\s+refers\s+to\s+([^.]+)/i, score: 4 },
    { regex: /\b([a-zA-Z\s]{3,25})\b\s+defines\s+([^.]+)/i, score: 4 },
    { regex: /\b([a-zA-Z\s]{3,25})\b\s+was\s+(?:created|invented|discovered)\s+(?:in|by)\s+([^.]+)/i, score: 3 }
  ];

  const extractedFacts = [];
  for (const sentence of sentences) {
    for (const pattern of patterns) {
      const match = sentence.match(pattern.regex);
      if (match && match[1] && match[2]) {
        const keyword = match[1].trim();
        const definition = match[2].trim();
        // Avoid duplicate keywords
        if (!extractedFacts.some(f => f.keyword.toLowerCase() === keyword.toLowerCase())) {
          extractedFacts.push({ keyword, definition, original: sentence, score: pattern.score });
        }
      }
    }
  }

  // Sort by extraction score (quality of matches)
  extractedFacts.sort((a, b) => b.score - a.score);

  // If we found enough facts, construct questions from them
  if (extractedFacts.length >= 2) {
    const limit = Math.min(numQuestions, extractedFacts.length);
    for (let i = 0; i < limit; i++) {
      const fact = extractedFacts[i];
      
      // Select 3 distractors from other keywords
      const otherKeywords = extractedFacts
        .filter((_, idx) => idx !== i)
        .map(f => f.keyword);
      
      while (otherKeywords.length < 3) {
        otherKeywords.push(`Option ${String.fromCharCode(65 + otherKeywords.length)}`);
      }
      
      // Shuffle distractors
      const distractors = otherKeywords.sort(() => 0.5 - Math.random()).slice(0, 3);
      
      // Create options: 1 correct + 3 distractors
      const correctIndex = Math.floor(Math.random() * 4);
      const options = [];
      let distractorIdx = 0;
      for (let o = 0; o < 4; o++) {
        if (o === correctIndex) {
          options.push(fact.keyword);
        } else {
          options.push(distractors[distractorIdx++]);
        }
      }

      questions.push({
        question: `Based on the document: what term is defined as follows? \n"...${fact.definition.substring(0, 120)}${fact.definition.length > 120 ? '...' : ''}"`,
        options: options.map((opt, idx) => `${String.fromCharCode(65 + idx)}. ${opt}`),
        correct_answer: correctIndex,
        explanation: `According to the uploaded document: "${fact.original}"`
      });
    }
  }

  // If we couldn't extract enough facts (e.g. document too short or formats didn't match),
  // fall back to reading random sentences and asking comprehension questions.
  if (questions.length < numQuestions) {
    const needed = numQuestions - questions.length;
    const availableSentences = sentences.filter(s => s.split(' ').length > 8 && s.split(' ').length < 30);
    
    // Shuffle sentences
    const shuffled = availableSentences.sort(() => 0.5 - Math.random());
    const textSamples = shuffled.slice(0, Math.min(needed, shuffled.length));

    textSamples.forEach((sentence) => {
      // Pick a random word from the sentence as the blank
      const words = sentence.replace(/[.,/#!$%^&*;:{}=\-_`~()]/g,"").split(' ').filter(w => w.length > 5);
      if (words.length > 0) {
        const blankWord = words[Math.floor(Math.random() * words.length)];
        const questionText = sentence.replace(new RegExp(`\\b${escapeRegExp(blankWord)}\\b`, 'i'), '__________');
        
        // Random distractors (just general words or other words from the file)
        const allWords = cleanText.replace(/[.,/#!$%^&*;:{}=\-_`~()]/g,"").split(' ').filter(w => w.length > 5 && w.toLowerCase() !== blankWord.toLowerCase());
        const uniqueWords = [...new Set(allWords)].sort(() => 0.5 - Math.random()).slice(0, 3);
        while (uniqueWords.length < 3) {
          uniqueWords.push("alternative");
        }
        
        const correctIndex = Math.floor(Math.random() * 4);
        const options = [];
        let distIdx = 0;
        for (let o = 0; o < 4; o++) {
          if (o === correctIndex) {
            options.push(blankWord);
          } else {
            options.push(uniqueWords[distIdx++]);
          }
        }

        questions.push({
          question: `Fill in the blank from the document content: \n"${questionText}"`,
          options: options.map((opt, idx) => `${String.fromCharCode(65 + idx)}. ${opt}`),
          correct_answer: correctIndex,
          explanation: `The full sentence in the document is: "${sentence}"`
        });
      }
    });
  }

  // Double fallback if file was empty or had no sentences
  if (questions.length === 0) {
    return generateLocalTopicQuiz("General Science", numQuestions, difficulty);
  }

  return {
    subject: quizTitle || "Document Review Quiz",
    description: "Generated dynamically from the uploaded document.",
    questions: questions.slice(0, numQuestions)
  };
}

/**
 * Generates a quiz from local preset banks or generates a custom generic quiz on a topic
 */
export function generateLocalTopicQuiz(topic, numQuestions, difficulty) {
  const normTopic = topic.toLowerCase().trim();
  
  // Check if we have preset questions
  let presetKey = Object.keys(PRESET_TOPICS).find(key => normTopic.includes(key));
  if (presetKey && PRESET_TOPICS[presetKey]) {
    const data = PRESET_TOPICS[presetKey];
    // Return requested number of questions
    const shuffledQ = [...data.questions].sort(() => 0.5 - Math.random());
    return {
      subject: data.subject,
      description: data.description,
      questions: shuffledQ.slice(0, Math.min(numQuestions, shuffledQ.length))
    };
  }

  // Generate a generic topic quiz if topic is not preset
  const questions = [];
  for (let i = 1; i <= numQuestions; i++) {
    const correctIdx = Math.floor(Math.random() * 4);
    const options = [
      `Key concept of ${topic} regarding structure and applications.`,
      `Alternate theoretical approach to ${topic} validation.`,
      `Practical methodologies used in standard ${topic} implementations.`,
      `Historical development phases of ${topic} across decades.`
    ];
    
    const shuffledOpts = [];
    for (let o = 0; o < 4; o++) {
      shuffledOpts.push(`${String.fromCharCode(65 + o)}. Option ${o + 1} - ${options[o]}`);
    }

    questions.push({
      question: `Question ${i}: Which of the following best describes the core principle of ${topic} at a ${difficulty} level?`,
      options: shuffledOpts,
      correct_answer: correctIdx,
      explanation: `In standard curriculum, the core principles of ${topic} emphasize systemic analysis and practical implementations appropriate for ${difficulty} level study.`
    });
  }

  return {
    subject: `${topic.charAt(0).toUpperCase() + topic.slice(1)} Explorer`,
    description: `A customized conceptual quiz covering topics on ${topic}.`,
    questions: questions
  };
}

/**
 * Main local generator entry point
 */
export function generateLocalQuiz(sourceType, sourceData, title, numQuestions, difficulty) {
  if (sourceType === 'document') {
    return parseTextToQuiz(sourceData, title, numQuestions, difficulty);
  } else {
    return generateLocalTopicQuiz(sourceData || "General Knowledge", numQuestions, difficulty);
  }
}

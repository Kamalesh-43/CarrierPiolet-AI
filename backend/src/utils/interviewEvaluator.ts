import { getGeminiModelWithFallback } from './aiModel';
import { 
  generateQuestionPrompt, 
  generateEvaluationPrompt,
  generateOverallReportPrompt 
} from './interviewPrompt';

export interface GeneratedQuestion {
  question: string;
  category: string;
}

export interface AnswerEvaluation {
  score: number;
  feedback: string;
}

export interface InterviewReportData {
  overallScore: number;
  feedbackSummary: string;
  strengths: string[];
  weaknesses: string[];
  recommendedTopics: string[];
}

const getGeminiModel = () => {
  return getGeminiModelWithFallback();
};

const parseJSON = <T>(text: string): T => {
  const cleanText = text.replace(/```json/gi, '').replace(/```/g, '').trim();
  const match = cleanText.match(/\{[\s\S]*\}/);
  if (match) {
    try {
      const sanitized = match[0].replace(/,\s*}/g, '}').replace(/,\s*\]/g, ']');
      return JSON.parse(sanitized) as T;
    } catch {
      return JSON.parse(match[0]) as T;
    }
  }
  return JSON.parse(cleanText) as T;
};

// Fallback question banks organized by role and interview type
const FALLBACK_QUESTIONS: Record<string, { question: string; category: string }[]> = {
  hr: [
    { question: 'Tell me about a challenging technical or workplace obstacle you encountered and how you navigated it.', category: 'Behavioral' },
    { question: 'Can you describe a situation where you had a disagreement with a peer or stakeholder, and how you resolved it constructively?', category: 'Conflict Resolution' },
    { question: 'How do you prioritize competing deadlines and maintain focus when multiple priorities shift rapidly?', category: 'Time Management' },
    { question: 'Describe a project or technical failure you experienced. What caused it and what key lessons did you take away?', category: 'Self Reflection' },
    { question: 'Where do you see yourself developing professionally over the next 2-3 years, and what skills are you currently strengthening?', category: 'Career Vision' }
  ],
  frontend: [
    { question: 'Can you explain the concept of the Virtual DOM, reconciliation, and how modern React optimizes UI updates?', category: 'Frontend Architecture' },
    { question: 'How do you approach state management in a large-scale web application, and how do you choose between local state, Context, and external state libraries?', category: 'State Management' },
    { question: 'What strategies and browser APIs do you utilize to diagnose and improve Core Web Vitals and runtime performance?', category: 'Performance Optimization' },
    { question: 'Can you explain the differences between Client-Side Rendering (CSR), Server-Side Rendering (SSR), and Static Site Generation (SSG)?', category: 'Web Architecture' },
    { question: 'How do you ensure web accessibility (WCAG/a11y), semantic markup, and cross-browser consistency in your components?', category: 'Accessibility & Quality' }
  ],
  backend: [
    { question: 'How does the Node.js event loop work, and how does it manage asynchronous non-blocking I/O operations without multi-threading?', category: 'Runtime Fundamentals' },
    { question: 'How do you approach database schema design, indexing strategies, and query optimization for high-read vs high-write workloads?', category: 'Database Systems' },
    { question: 'Explain how you design and implement a secure token-based authentication and authorization architecture using JWTs and refresh tokens.', category: 'Security' },
    { question: 'How do you implement caching, distributed rate-limiting, and circuit breakers to prevent cascading service degradation in backend APIs?', category: 'System Reliability' },
    { question: 'What are the trade-offs between ACID transactions in relational databases and eventual consistency in distributed data stores?', category: 'Distributed Systems' }
  ],
  fullstack: [
    { question: 'Walk me through the complete lifecycle of a client HTTP/HTTPS request from the browser address bar to the backend server and back to DOM rendering.', category: 'End-to-End Architecture' },
    { question: 'How do you structure a full-stack repository to share types, maintain clean separation of concerns, and minimize bundle bloat?', category: 'Code Architecture' },
    { question: 'What security practices do you implement to guard against Common Web Vulnerabilities like XSS, CSRF, and SQL Injection?', category: 'Web Security' },
    { question: 'How do you design RESTful or GraphQL endpoints to ensure backward compatibility and predictable versioning as features grow?', category: 'API Design' },
    { question: 'How do you set up automated continuous integration and continuous deployment (CI/CD) pipelines with Docker and testing suites?', category: 'DevOps & Tooling' }
  ],
  default: [
    { question: 'Can you walk me through an end-to-end software project you built recently, highlighting the key technical decisions you made?', category: 'System Architecture' },
    { question: 'How do you approach debugging complex, intermittent issues in production environments?', category: 'Troubleshooting' },
    { question: 'What testing strategies (unit, integration, end-to-end) do you adopt to ensure reliability before releasing new features?', category: 'Code Quality' },
    { question: 'How do you approach learning a completely new programming language, framework, or cloud tool under tight deadlines?', category: 'Adaptability' },
    { question: 'What criteria do you use to evaluate whether to build a custom solution from scratch or integrate a third-party library or service?', category: 'Engineering Judgment' }
  ]
};

const getFallbackQuestion = (targetRole: string, interviewType: string, previousQuestions: string[]): GeneratedQuestion => {
  let bank = FALLBACK_QUESTIONS.default;
  const lowerRole = targetRole.toLowerCase();
  const lowerType = interviewType.toLowerCase();

  if (lowerType.includes('hr') || lowerType.includes('behavioral')) {
    bank = FALLBACK_QUESTIONS.hr;
  } else if (lowerRole.includes('frontend') || lowerRole.includes('react') || lowerRole.includes('ui')) {
    bank = FALLBACK_QUESTIONS.frontend;
  } else if (lowerRole.includes('backend') || lowerRole.includes('node') || lowerRole.includes('api')) {
    bank = FALLBACK_QUESTIONS.backend;
  } else if (lowerRole.includes('fullstack') || lowerRole.includes('full-stack') || lowerRole.includes('software')) {
    bank = FALLBACK_QUESTIONS.fullstack;
  }

  // Find a question from the bank that hasn't been asked yet
  const unasked = bank.filter(q => !previousQuestions.some(prev => prev.toLowerCase().includes(q.question.toLowerCase().slice(0, 30))));
  if (unasked.length > 0) {
    return unasked[0];
  }

  // Fallback to any unasked default question
  const defaultUnasked = FALLBACK_QUESTIONS.default.filter(q => !previousQuestions.some(prev => prev.toLowerCase().includes(q.question.toLowerCase().slice(0, 30))));
  if (defaultUnasked.length > 0) {
    return defaultUnasked[0];
  }

  return {
    question: `In your role as a ${targetRole}, how do you evaluate technical trade-offs between speed of delivery and code quality?`,
    category: 'Engineering Best Practices'
  };
};

export const generateNextQuestion = async (
  targetRole: string,
  interviewType: string,
  difficulty: string,
  resumeSkills: string[],
  githubSkills: string[],
  previousQuestions: string[]
): Promise<GeneratedQuestion> => {
  const model = getGeminiModel();
  const prompt = generateQuestionPrompt(
    targetRole, 
    interviewType, 
    difficulty, 
    resumeSkills, 
    githubSkills, 
    previousQuestions
  );

  try {
    const result = await model.generateContent(prompt);
    const parsed = parseJSON<GeneratedQuestion>(result.response.text());
    if (parsed && parsed.question) {
      return parsed;
    }
    console.warn('AI returned response without valid question field, using fallback question.');
    return getFallbackQuestion(targetRole, interviewType, previousQuestions);
  } catch (error) {
    console.error('Error generating interview question with AI, falling back to curated question bank:', error);
    return getFallbackQuestion(targetRole, interviewType, previousQuestions);
  }
};

export const evaluateAnswer = async (
  question: string,
  answer: string,
  targetRole: string,
  interviewType: string,
  difficulty: string
): Promise<AnswerEvaluation> => {
  const model = getGeminiModel();
  const prompt = generateEvaluationPrompt(question, answer, targetRole, interviewType, difficulty);

  try {
    const result = await model.generateContent(prompt);
    const parsed = parseJSON<AnswerEvaluation>(result.response.text());
    if (parsed && typeof parsed.score === 'number' && parsed.feedback) {
      return parsed;
    }
  } catch (error) {
    console.error('Error evaluating answer with AI, using rubric-based fallback evaluation:', error);
  }

  // Graceful fallback evaluation based on answer substance
  const words = answer.trim().split(/\s+/).length;
  let score = 70;
  let feedback = 'Good attempt. The answer addresses the core concept, but providing more concrete implementation details and real-world examples would make it stronger.';

  if (words < 15) {
    score = 55;
    feedback = 'The answer is too brief. Try to structure your response using the STAR method (Situation, Task, Action, Result) and explain your reasoning in greater depth.';
  } else if (words > 60) {
    score = 85;
    feedback = 'Strong and thorough answer with good technical depth and structured explanation. Consider highlighting key edge cases or trade-offs to stand out even further.';
  } else {
    score = 75;
    feedback = 'Clear response that covers the fundamentals. Adding specific examples from your past projects or code experiences will elevate your answer.';
  }

  return { score, feedback };
};

export const generateFinalReport = async (
  targetRole: string,
  interviewType: string,
  questionsAndAnswers: { question: string, answer: string, score: number, feedback: string }[]
): Promise<InterviewReportData> => {
  const model = getGeminiModel();
  const prompt = generateOverallReportPrompt(targetRole, interviewType, questionsAndAnswers);

  try {
    const result = await model.generateContent(prompt);
    const parsed = parseJSON<InterviewReportData>(result.response.text());
    if (parsed && typeof parsed.overallScore === 'number' && parsed.feedbackSummary) {
      return parsed;
    }
  } catch (error) {
    console.error('Error generating final report with AI, calculating report summary fallback:', error);
  }

  const scores = questionsAndAnswers.map(qa => qa.score).filter(s => typeof s === 'number');
  const avgScore = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 75;

  return {
    overallScore: avgScore,
    feedbackSummary: `Completed mock interview for ${targetRole} (${interviewType}). Demonstrated good problem-solving foundation with opportunities to expand on technical precision and practical system considerations.`,
    strengths: [
      'Clear conversational communication and structured answers',
      'Solid foundational understanding of core concepts',
      'Willingness to address challenging questions directly'
    ],
    weaknesses: [
      'Could incorporate more specific metrics and results into responses',
      'Opportunity to discuss architectural trade-offs in greater detail'
    ],
    recommendedTopics: [
      'System Architecture & Design Patterns',
      'Production Performance Profiling',
      'Behavioral Interview STAR Framework'
    ]
  };
};

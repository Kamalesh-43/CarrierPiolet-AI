export const generateQuestionPrompt = (
  targetRole: string,
  interviewType: string,
  difficulty: string,
  resumeSkills: string[],
  githubSkills: string[],
  previousQuestions: string[]
): string => {
  return `
You are an expert Technical Interviewer for a Top Tier Tech Company.
You are conducting a ${difficulty} level ${interviewType} interview for the role of ${targetRole}.

Candidate's Background:
- Resume Skills: ${resumeSkills.length > 0 ? resumeSkills.join(', ') : 'Not provided'}
- GitHub Skills: ${githubSkills.length > 0 ? githubSkills.join(', ') : 'Not provided'}

Previous questions asked in this session:
${previousQuestions.length > 0 ? previousQuestions.map((q, i) => (i + 1) + '. ' + q).join('\\n') : 'None. This is the first question.'}

Task: Generate ONE highly relevant interview question for this candidate.
If the type is "Technical Interview", focus on problem-solving or system design relevant to their skills.
If "HR Interview", focus on behavioral aspects, conflict resolution, and cultural fit.
The question should not repeat previous questions.
Make it sound conversational.

Return ONLY a valid JSON object in this exact structure with no markdown wrapping:
{
  "question": "The interview question text",
  "category": "e.g., Technical, Behavioral, System Design"
}
`;
};

export const generateEvaluationPrompt = (
  question: string,
  answer: string,
  targetRole: string,
  interviewType: string,
  difficulty: string
): string => {
  return `
You are an expert Technical Interviewer and AI Grader.
Evaluate the candidate's answer to the following interview question.

Role: ${targetRole}
Interview Type: ${interviewType}
Difficulty: ${difficulty}

Question: "${question}"
Candidate's Answer: "${answer}"

Task: Evaluate the answer based on accuracy, clarity, confidence, and completeness.
Return ONLY a valid JSON object in this exact structure with no markdown wrapping:
{
  "score": 85, // Integer between 0 and 100
  "feedback": "A concise paragraph explaining what was good and what could be improved."
}
`;
};

export const generateOverallReportPrompt = (
  targetRole: string,
  interviewType: string,
  questionsAndAnswers: { question: string, answer: string, score: number, feedback: string }[]
): string => {
  return `
You are an expert Technical Recruiter and Engineering Manager.
Review the following mock interview session and generate a comprehensive final report.

Role: ${targetRole}
Interview Type: ${interviewType}

Session Details:
${questionsAndAnswers.map((qa, i) => `
Q${i+1}: ${qa.question}
A${i+1}: ${qa.answer}
Score: ${qa.score}/100
AI Feedback: ${qa.feedback}
`).join('\n')}

Calculate the overall score based on the individual question scores and the candidate's general performance.
Identify their strengths and weaknesses.
Suggest specific learning topics or resources for improvement.

Return ONLY a valid JSON object in this exact structure with no markdown wrapping:
{
  "overallScore": 82, // Integer 0-100
  "feedbackSummary": "A concise overall summary of their performance.",
  "strengths": ["Strength 1", "Strength 2"],
  "weaknesses": ["Weakness 1", "Weakness 2"],
  "recommendedTopics": ["Topic 1", "Topic 2"]
}
`;
};

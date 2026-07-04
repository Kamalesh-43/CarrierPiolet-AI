export const generateJobAnalysisPrompt = (
  jobTitle: string,
  company: string,
  jobDescription: string,
  requiredSkills: string[],
  resumeSkills: string[],
  githubSkills: string[],
  targetRole: string
): string => {
  return `
You are an expert Technical Recruiter and Senior AI Architect.
Analyze the match between a candidate's profile and a specific job opening.

Job Title: ${jobTitle}
Company: ${company}
Job Description Overview / Key Skills: ${jobDescription}
Job Required Skills: ${requiredSkills.join(', ')}

Candidate's Target Role: ${targetRole}
Candidate's Resume Skills: ${resumeSkills.join(', ')}
Candidate's GitHub Skills: ${githubSkills.join(', ')}

Your task is to determine the Match Percentage (0-100), identify missing skills, and provide a short explanation for the match, estimated interview difficulty, and preparation topics.

You MUST return ONLY a valid JSON object matching the EXACT structure below, with no markdown formatting, no backticks, and no extra text.

{
  "matchPercentage": 85,
  "missingSkills": ["skill1", "skill2"],
  "explanation": "A short, encouraging paragraph explaining why the user is a good (or bad) fit for this role based on their background.",
  "interviewDifficulty": "Medium",
  "prepTopics": ["Topic 1", "Topic 2", "Topic 3"]
}
`;
};

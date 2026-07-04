import { ReadinessMetrics } from './readinessCalculator';

export const generateReadinessPrompt = (
  metrics: ReadinessMetrics,
  overallScore: number,
  readinessLevel: string,
  targetRole?: string
): string => {
  return `
You are an expert AI Career Coach and Tech Recruiter.
Analyze the following Job Readiness profile for a candidate aiming for a \${targetRole || 'Tech Role'}.

### Candidate Scores:
- **Resume Score:** \${metrics.resumeScore}/100
- **GitHub Profile Score:** \${metrics.githubScore}/100
- **Skill Gap Score:** \${metrics.skillGapScore}/100
- **Learning Roadmap Progress:** \${metrics.roadmapScore}/100
- **Projects Completed:** \${metrics.projectScore}/100
- **Mock Interview Performance:** \${metrics.interviewScore}/100
- **Certifications:** \${metrics.certificationScore}/100

### Overall Evaluation:
- **Overall Score:** \${overallScore}/100
- **Current Readiness Level:** \${readinessLevel}

Based on this data, provide a structured JSON response containing a personalized career analysis.
Do not include any Markdown formatting in your response. Ensure the output is valid JSON format.

### Expected JSON Format:
{
  "strengths": ["string", "string", "string"],
  "weaknesses": ["string", "string", "string"],
  "recommendations": ["string", "string", "string"],
  "estimatedTimeToReady": "string (e.g., '3-4 Months')",
  "learningPriority": "string (e.g., 'Focus heavily on building full-stack projects to improve your project score.')",
  "suggestedCertifications": ["string", "string"],
  "suggestedProjects": ["string", "string"],
  "suggestedInterviewPreparation": "string (e.g., 'Practice System Design rounds as your interview score suggests a gap.')"
}
`;
};

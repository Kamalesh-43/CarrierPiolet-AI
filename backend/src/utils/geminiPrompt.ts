export const generateSkillGapPrompt = (
  targetRole: string,
  resumeSkills: string[],
  githubSkills: string[]
): string => {
  return `
You are an expert Technical Recruiter and Senior AI Architect.
Analyze the skill gap between a candidate's current skills and their target role.

Target Role: ${targetRole}
Resume Skills: ${resumeSkills.join(', ')}
GitHub Skills: ${githubSkills.join(', ')}

Your task is to identify missing skills, strengths, and provide a concrete learning roadmap.
You MUST return ONLY a valid JSON object matching the EXACT structure below, with no markdown formatting, no backticks, and no extra text.

{
  "missingSkills": ["skill1", "skill2"],
  "recommendedSkills": ["skill3", "skill4"],
  "recommendedCertifications": ["cert1", "cert2"],
  "recommendedProjects": ["project1", "project2"],
  "careerReadiness": 75,
  "estimatedDuration": "3 months"
}
`;
};

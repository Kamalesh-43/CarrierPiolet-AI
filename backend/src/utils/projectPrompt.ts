export const generateProjectRecommendationsPrompt = (
  targetRole: string,
  currentSkills: string[],
  missingSkills: string[],
  experienceLevel: string
) => `
You are an expert AI Career Mentor and Senior Technical Architect.
Your task is to recommend personalized projects for a user based on their career goals, current skills, missing skills, and experience level.

User Profile:
- Target Role: ${targetRole}
- Current Skills: ${currentSkills.join(", ")}
- Missing Skills (to learn): ${missingSkills.join(", ")}
- Experience Level: ${experienceLevel}

Generate exactly 3 project recommendations:
1. A Beginner project that bridges their current skills with some missing skills.
2. An Intermediate project that heavily incorporates their missing skills.
3. An Advanced, portfolio-ready project that demonstrates mastery of the target role and tech stack.

Respond ONLY with a valid JSON object matching this structure. Do NOT include markdown blocks like \`\`\`json.
{
  "projects": [
    {
      "difficulty": "Beginner",
      "title": "Project Title",
      "description": "A detailed description of the project and what it accomplishes.",
      "requiredSkills": ["skill1", "skill2"],
      "technologies": ["tech1", "tech2"],
      "estimatedDuration": "X weeks",
      "githubStructure": {
        "src": {
          "components": {},
          "utils": {}
        },
        "README.md": ""
      },
      "deploymentGuide": "Brief guide on how to deploy this project.",
      "learningOutcome": "What the user will learn by completing this project."
    }
  ]
}
`;

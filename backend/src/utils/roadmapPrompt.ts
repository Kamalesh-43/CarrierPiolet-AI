export const generateRoadmapPrompt = (
  targetRole: string,
  currentSkills: string[],
  missingSkills: string[],
  dailyStudyTime: number,
  learningPreference: string = 'practical'
) => `
You are an expert Career Coach and Senior Technical Educator. 
Create a highly detailed, personalized learning roadmap for a user who wants to become a **${targetRole}**.

User Profile:
- Target Role: ${targetRole}
- Current Skills: ${currentSkills.length > 0 ? currentSkills.join(', ') : 'None / Beginner'}
- Missing Skills (to focus on): ${missingSkills.length > 0 ? missingSkills.join(', ') : 'All fundamentals for the role'}
- Daily Study Time: ${dailyStudyTime} hours
- Learning Preference: ${learningPreference}

Instructions:
1. Provide a realistic duration in weeks based on their daily study time and missing skills.
2. Break down the learning journey week by week.
3. For each week, provide a list of topics, and break down daily tasks (day 1 to day 7).
4. Recommend high-quality free resources (YouTube queries, official documentation links, free courses).
5. Recommend 3-5 projects (mix of mini and major projects) to build during the roadmap.

Respond strictly in the following JSON format without any markdown wrappers or extra text:

{
  "durationWeeks": 12,
  "weeklyPlan": [
    {
      "week": 1,
      "title": "Module Title",
      "topics": ["Topic 1", "Topic 2"]
    }
  ],
  "dailyTasks": [
    {
      "week": 1,
      "day": 1,
      "task": "Specific actionable task",
      "completed": false
    }
  ],
  "recommendedResources": [
    {
      "title": "Resource Title",
      "type": "YouTube | Documentation | Course",
      "link": "URL or Search Query"
    }
  ],
  "recommendedProjects": [
    {
      "title": "Project Name",
      "description": "Short description",
      "difficulty": "Beginner | Intermediate | Advanced"
    }
  ]
}
`;

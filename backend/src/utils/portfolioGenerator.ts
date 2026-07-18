import { GoogleGenerativeAI } from '@google/generative-ai';

export interface PortfolioContent {
  hero: {
    tagline: string;
    headline: string;
    summary: string;
  };
  about: {
    bio: string;
    keyStrengths: string[];
  };
  skills: {
    category: string;
    items: string[];
  }[];
  projects: {
    name: string;
    description: string;
    technologies: string[];
    link?: string;
    github?: string;
  }[];
  experience: {
    role: string;
    company: string;
    duration: string;
    highlights: string[];
  }[];
}

const generatePortfolioPrompt = (
  userData: any,
  resumeAnalysis: any,
  githubAnalysis: any,
  projects: any[]
): string => {
  return `
You are an expert AI Portfolio Copywriter and Developer Advocate.
Using the following user data, generate a complete, professional, and highly engaging portfolio website content structure.
Improve the wording, use strong action verbs, and ensure it highlights the user's best skills.

User: ${userData?.name}
Target Role: ${userData?.targetRole || 'Software Engineer'}
Resume Skills: ${resumeAnalysis?.skills?.join(', ') || 'None'}
Resume Summary: ${JSON.stringify(resumeAnalysis?.experience || [])}
GitHub Top Languages: ${JSON.stringify(githubAnalysis?.languages || {})}
GitHub Score: ${githubAnalysis?.githubScore || 0}
Recommended Projects (from Roadmap/Platform): ${JSON.stringify(projects.map((p: any) => p.title))}

Your task:
1. Write a catchy Hero section (headline and short summary).
2. Write a professional About bio highlighting strengths.
3. Organize skills into 3-4 logical categories (e.g., Frontend, Backend, Tools).
4. Select up to 4 best projects (from resume or recommended) and write compelling descriptions for them.
5. Summarize experience into a clean structure.

You MUST return ONLY a valid JSON object matching the EXACT structure below, with no markdown formatting and no extra text.

{
  "hero": {
    "tagline": "Crafting digital experiences",
    "headline": "Hi, I'm [Name], a [Target Role]",
    "summary": "Short 2-3 sentence engaging summary."
  },
  "about": {
    "bio": "A professional paragraph about their background and passion.",
    "keyStrengths": ["Strength 1", "Strength 2"]
  },
  "skills": [
    { "category": "Frontend", "items": ["React", "TypeScript"] }
  ],
  "projects": [
    { 
      "name": "Project Name", 
      "description": "Engaging description using action verbs.", 
      "technologies": ["Tech1", "Tech2"],
      "github": "url if available"
    }
  ],
  "experience": [
    {
      "role": "Software Engineer",
      "company": "Company Name",
      "duration": "2021 - Present",
      "highlights": ["Did X achieving Y", "Built Z"]
    }
  ]
}
`;
};

export const generatePortfolioContent = async (
  userData: any,
  resumeAnalysis: any,
  githubAnalysis: any,
  projects: any[]
): Promise<PortfolioContent> => {
  const apiKey = process.env.GEMINI_API_KEY || '';
  if (!apiKey) throw new Error('GEMINI_API_KEY is missing');

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
  const prompt = generatePortfolioPrompt(userData, resumeAnalysis, githubAnalysis, projects);

  let retries = 3;
  while (retries > 0) {
    try {
      const result = await model.generateContent(prompt);
      let text = await result.response.text();
      text = text.replace(/```json/gi, '').replace(/```/g, '').trim();
      return JSON.parse(text) as PortfolioContent;
    } catch (error: any) {
      console.error(`Error generating AI Portfolio (Retries left: ${retries - 1}):`, error.message);
      retries--;
      if (retries === 0) throw new Error('Failed to generate portfolio content with AI');
      // Wait 2 seconds before retrying
      await new Promise(res => setTimeout(res, 2000));
    }
  }
  throw new Error('Failed to generate portfolio content with AI');
};

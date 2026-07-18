import { GoogleGenerativeAI } from '@google/generative-ai';

export interface ResumeBuilderContent {
  personalInfo: {
    name: string;
    email: string;
    phone: string;
    location: string;
    linkedin: string;
    github: string;
    portfolio: string;
  };
  summary: string;
  experience: {
    id: string;
    role: string;
    company: string;
    location: string;
    duration: string;
    bullets: string[];
  }[];
  education: {
    id: string;
    degree: string;
    institution: string;
    duration: string;
    gpa?: string;
  }[];
  projects: {
    id: string;
    name: string;
    description: string;
    technologies: string[];
    link?: string;
  }[];
  skills: {
    languages: string[];
    frameworks: string[];
    tools: string[];
  };
}

const generateResumePrompt = (
  userData: any,
  resumeAnalysis: any,
  githubAnalysis: any
): string => {
  return `
You are an expert Resume Writer and ATS Optimizer.
Take the following user data and convert it into a perfectly structured, ATS-optimized resume.
Rewrite bullet points to use strong action verbs (e.g., Developed, Architected, Spearheaded) and quantify achievements where possible.

User: ${userData?.name}, Email: ${userData?.email}
Target Role: ${userData?.targetRole || 'Software Engineer'}
Current Resume Data: ${JSON.stringify(resumeAnalysis || {})}
GitHub Stats: Languages: ${JSON.stringify(githubAnalysis?.languages || {})}, Stars: ${githubAnalysis?.stars}

Your task:
1. Generate a strong Professional Summary (3-4 sentences).
2. Clean up and optimize Experience bullets. Generate realistic filler if lacking, but keep it plausible based on their skills.
3. Organize Projects with strong descriptions.
4. Categorize Skills into Languages, Frameworks, and Tools.

You MUST return ONLY a valid JSON object matching the EXACT structure below, with no markdown formatting and no extra text. Use UUIDs or random strings for 'id' fields.

{
  "personalInfo": {
    "name": "Full Name",
    "email": "email@example.com",
    "phone": "Phone Number",
    "location": "City, Country",
    "linkedin": "linkedin.com/in/username",
    "github": "github.com/username",
    "portfolio": "portfolio.com"
  },
  "summary": "Professional summary paragraph...",
  "experience": [
    {
      "id": "exp-1",
      "role": "Title",
      "company": "Company",
      "location": "Remote",
      "duration": "Jan 2020 - Present",
      "bullets": ["Action verb + context + result"]
    }
  ],
  "education": [
    {
      "id": "edu-1",
      "degree": "B.S. Computer Science",
      "institution": "University",
      "duration": "2016 - 2020",
      "gpa": "3.8"
    }
  ],
  "projects": [
    {
      "id": "proj-1",
      "name": "Project Name",
      "description": "Optimized description...",
      "technologies": ["React", "Node"],
      "link": "url"
    }
  ],
  "skills": {
    "languages": ["JavaScript", "Python"],
    "frameworks": ["React", "Express"],
    "tools": ["Git", "Docker"]
  }
}
`;
};

export const generateResumeContent = async (
  userData: any,
  resumeAnalysis: any,
  githubAnalysis: any
): Promise<ResumeBuilderContent> => {
  const apiKey = process.env.GEMINI_API_KEY || '';
  if (!apiKey) throw new Error('GEMINI_API_KEY is missing');

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
  const prompt = generateResumePrompt(userData, resumeAnalysis, githubAnalysis);

  let retries = 3;
  while (retries > 0) {
    try {
      const result = await model.generateContent(prompt);
      let text = await result.response.text();
      text = text.replace(/```json/gi, '').replace(/```/g, '').trim();
      return JSON.parse(text) as ResumeBuilderContent;
    } catch (error: any) {
      console.error(`Error generating AI Resume (Retries left: ${retries - 1}):`, error.message);
      retries--;
      if (retries === 0) throw new Error('Failed to generate resume content with AI');
      await new Promise(res => setTimeout(res, 2000));
    }
  }
  throw new Error('Failed to generate resume content with AI');
};

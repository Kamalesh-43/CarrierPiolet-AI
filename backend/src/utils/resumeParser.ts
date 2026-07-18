import fs from 'fs';
const pdfParse = require('pdf-parse');
import mammoth from 'mammoth';

interface ParsedResume {
  name: string;
  email: string;
  phone: string;
  skills: string[];
  education: any[];
  projects: any[];
  certifications: any[];
  experience: any[];
  technicalSkills: string[];
  softSkills: string[];
  languages: string[];
  resumeScore: number;
}

export const parseResume = async (filePath: string, fileType: string): Promise<ParsedResume> => {
  let text = '';

  if (fileType === 'application/pdf') {
    const dataBuffer = fs.readFileSync(filePath);
    const data = await pdfParse(dataBuffer);
    text = data.text;
  } else if (
    fileType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ) {
    const result = await mammoth.extractRawText({ path: filePath });
    text = result.value;
  } else {
    throw new Error('Unsupported file type for parsing');
  }

  return extractInformation(text);
};

const extractInformation = (text: string): ParsedResume => {
  const emailRegex = /([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9._-]+)/gi;
  const phoneRegex = /(?:(?:\+?1\s*(?:[.-]\s*)?)?(?:\(\s*([2-9]1[02-9]|[2-9][02-8]1|[2-9][02-8][02-9])\s*\)|([2-9]1[02-9]|[2-9][02-8]1|[2-9][02-8][02-9]))\s*(?:[.-]\s*)?)?([2-9]1[02-9]|[2-9][02-9]1|[2-9][02-9]{2})\s*(?:[.-]\s*)?([0-9]{4})(?:\s*(?:#|x\.?|ext\.?|extension)\s*(\d+))?/g;

  const emails = text.match(emailRegex) || [];
  const phones = text.match(phoneRegex) || [];
  
  // Very basic keyword extraction for demonstration
  const commonTechSkills = ['JavaScript', 'TypeScript', 'React', 'Node.js', 'Python', 'Java', 'C++', 'SQL', 'MongoDB', 'AWS', 'Docker'];
  const commonSoftSkills = ['Leadership', 'Communication', 'Teamwork', 'Problem Solving', 'Time Management'];
  const commonLanguages = ['English', 'Spanish', 'French', 'German', 'Mandarin', 'Hindi'];
  
  const escapeRegExp = (str: string) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const getSkillRegex = (skill: string) => {
    const escaped = escapeRegExp(skill);
    const startBoundary = /^\w/.test(skill) ? '\\b' : '';
    const endBoundary = /\w$/.test(skill) ? '\\b' : '';
    return new RegExp(`${startBoundary}${escaped}${endBoundary}`, 'i');
  };

  const foundTechSkills = commonTechSkills.filter(skill => getSkillRegex(skill).test(text));
  const foundSoftSkills = commonSoftSkills.filter(skill => getSkillRegex(skill).test(text));
  const foundLanguages = commonLanguages.filter(skill => getSkillRegex(skill).test(text));

  // Determine score
  let score = 0;
  if (emails.length > 0) score += 5;
  if (phones.length > 0) score += 5; // Contact info -> 10
  if (foundTechSkills.length > 0 || foundSoftSkills.length > 0) score += 20; // Skills -> 20
  
  // Add some mock data to reach standard scores if text has keywords like "project", "education", "experience"
  if (/education|university|college|degree/i.test(text)) score += 15;
  if (/project/i.test(text)) score += 20;
  if (/experience|work/i.test(text)) score += 20;
  if (/certificate|certification/i.test(text)) score += 10;
  
  return {
    name: 'Parsed User', // In a real system, you'd use NER or LLM
    email: emails[0] || '',
    phone: phones[0] || '',
    skills: [...foundTechSkills, ...foundSoftSkills],
    education: [{ institution: 'Sample University', degree: 'B.S. Computer Science' }], // Mocked
    projects: [{ name: 'Sample Project', description: 'Built an app' }], // Mocked
    certifications: [{ name: 'AWS Certified' }], // Mocked
    experience: [{ company: 'Sample Corp', role: 'Software Engineer' }], // Mocked
    technicalSkills: foundTechSkills,
    softSkills: foundSoftSkills,
    languages: foundLanguages.length > 0 ? foundLanguages : ['English'],
    resumeScore: score || 50, // default if nothing found
  };
};

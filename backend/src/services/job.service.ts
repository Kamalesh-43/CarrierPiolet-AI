import prisma from '../config/database';
import { analyzeJobMatch } from '../utils/jobAnalyzer';

// Mock data source for Jobs since real APIs (LinkedIn/Wellfound) are restricted.
// In a real scenario, this would be an external API call or web scraper.
const MOCK_JOBS = [
  {
    company: 'TechNova',
    title: 'Frontend Developer',
    location: 'San Francisco, CA',
    workMode: 'Remote',
    salary: '$80,000 - $110,000',
    requiredSkills: ['React', 'TypeScript', 'Tailwind CSS', 'Redux'],
    jobDescription: 'Looking for a skilled frontend developer to build responsive and accessible user interfaces for our flagship product.',
    applicationUrl: 'https://example.com/apply/1',
    source: 'LinkedIn'
  },
  {
    company: 'DataFlow Inc',
    title: 'Data Scientist Intern',
    location: 'New York, NY',
    workMode: 'Hybrid',
    salary: '$30 - $45 / hr',
    requiredSkills: ['Python', 'Pandas', 'Machine Learning', 'SQL'],
    jobDescription: 'Join our data team as an intern to help build predictive models and analyze user behavior.',
    applicationUrl: 'https://example.com/apply/2',
    source: 'Internshala'
  },
  {
    company: 'CloudSync',
    title: 'Backend Engineer',
    location: 'Austin, TX',
    workMode: 'Remote',
    salary: '$100,000 - $130,000',
    requiredSkills: ['Node.js', 'Express', 'PostgreSQL', 'AWS'],
    jobDescription: 'Build scalable backend services and REST APIs to support our growing mobile application user base.',
    applicationUrl: 'https://example.com/apply/3',
    source: 'Wellfound'
  },
  {
    company: 'AI Solutions',
    title: 'Full Stack Engineer',
    location: 'Seattle, WA',
    workMode: 'On-site',
    salary: '$120,000 - $150,000',
    requiredSkills: ['React', 'Node.js', 'MongoDB', 'Python'],
    jobDescription: 'End-to-end development of AI-powered web applications. Collaborate with data scientists and product managers.',
    applicationUrl: 'https://example.com/apply/4',
    source: 'LinkedIn'
  },
  {
    company: 'NextGen Startup',
    title: 'Software Engineering Intern',
    location: 'Remote',
    workMode: 'Remote',
    salary: '$25 / hr',
    requiredSkills: ['JavaScript', 'HTML/CSS', 'Git'],
    jobDescription: 'Great opportunity for a student to learn modern web development practices in a fast-paced environment.',
    applicationUrl: 'https://example.com/apply/5',
    source: 'Internshala'
  }
];

export class JobService {
  async getRecommendations(userId: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new Error('User not found');

    const resumeAnalysis = await prisma.resumeAnalysis.findFirst({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
    const githubAnalysis = await prisma.githubAnalysis.findFirst({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    const resumeSkills = resumeAnalysis?.skills || [];
    let githubSkills: string[] = [];
    if (githubAnalysis?.languages) {
        try {
            const parsedLangs = typeof githubAnalysis.languages === 'string' 
                ? JSON.parse(githubAnalysis.languages) 
                : githubAnalysis.languages;
            
            if (typeof parsedLangs === 'object' && parsedLangs !== null) {
                githubSkills = Object.keys(parsedLangs);
            }
        } catch (e) {
            console.error('Failed to parse github languages', e);
        }
    }
    const targetRole = user.targetRole || 'Software Engineer';

    const recommendations = [];

    // Analyze top 3 matches from mock jobs concurrently to avoid 30s timeout
    const analysisPromises = MOCK_JOBS.slice(0, 3).map(async (job) => {
      try {
        const aiAnalysis = await analyzeJobMatch(
          job.title,
          job.company,
          job.jobDescription,
          job.requiredSkills,
          resumeSkills,
          githubSkills,
          targetRole
        );

        const newRec = await prisma.jobRecommendation.create({
          data: {
            userId,
            company: job.company,
            title: job.title,
            location: job.location,
            workMode: job.workMode,
            salary: job.salary,
            matchPercentage: aiAnalysis.matchPercentage ?? aiAnalysis.matchScore ?? 0,
            requiredSkills: job.requiredSkills,
            missingSkills: aiAnalysis.missingSkills,
            applicationUrl: job.applicationUrl,
            source: job.source,
          }
        });
        
        return {
            ...newRec,
            explanation: aiAnalysis.explanation,
            interviewDifficulty: aiAnalysis.interviewDifficulty,
            prepTopics: aiAnalysis.prepTopics
        };
      } catch (err) {
        console.error('Error analyzing job:', err);
        return null;
      }
    });

    const results = await Promise.all(analysisPromises);
    for (const res of results) {
      if (res) recommendations.push(res);
    }

    // Sort by match percentage
    recommendations.sort((a, b) => b.matchPercentage - a.matchPercentage);
    return recommendations;
  }

  async searchJobs(query: { role?: string, location?: string, workMode?: string }) {
    let results = [...MOCK_JOBS];
    
    if (query.role) {
      const q = query.role.toLowerCase();
      results = results.filter(j => j.title.toLowerCase().includes(q));
    }
    if (query.location) {
        const q = query.location.toLowerCase();
        results = results.filter(j => j.location.toLowerCase().includes(q));
    }
    if (query.workMode) {
        const q = query.workMode.toLowerCase();
        results = results.filter(j => j.workMode.toLowerCase().includes(q));
    }
    return results;
  }

  async getSavedJobs(userId: string) {
    const savedJobs = await prisma.savedJob.findMany({
      where: { userId },
      include: {
        job: true
      },
      orderBy: { savedAt: 'desc' }
    });
    return savedJobs;
  }

  async saveJob(userId: string, jobRecommendationId: string) {
    // Upsert or create to avoid unique constraint errors
    const savedJob = await prisma.savedJob.upsert({
        where: {
            userId_jobRecommendationId: { userId, jobRecommendationId }
        },
        update: {},
        create: {
            userId,
            jobRecommendationId
        }
    });
    return savedJob;
  }

  async removeSavedJob(userId: string, id: string) {
    await prisma.savedJob.deleteMany({
      where: { id, userId }
    });
    return { success: true };
  }

  async getHistory(userId: string) {
    const history = await prisma.jobRecommendation.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 20
    });
    return history;
  }
}

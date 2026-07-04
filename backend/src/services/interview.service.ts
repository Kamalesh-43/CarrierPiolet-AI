import prisma from '../config/database';
import { 
  generateNextQuestion, 
  evaluateAnswer, 
  generateFinalReport 
} from '../utils/interviewEvaluator';

export class InterviewService {
  async startInterview(userId: string, targetRole: string, interviewType: string, difficulty: string) {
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

    const session = await prisma.interviewSession.create({
      data: {
        userId,
        targetRole,
        interviewType,
        difficulty
      }
    });

    const firstQuestion = await generateNextQuestion(
      targetRole, 
      interviewType, 
      difficulty, 
      resumeSkills, 
      githubSkills, 
      []
    );

    return {
      sessionId: session.id,
      question: firstQuestion
    };
  }

  async answerQuestion(sessionId: string, userId: string, question: string, answer: string, category: string) {
    const session = await prisma.interviewSession.findFirst({
      where: { id: sessionId, userId }
    });
    if (!session) throw new Error('Session not found');
    if (session.endedAt) throw new Error('Session is already ended');

    // Evaluate the answer
    const evaluation = await evaluateAnswer(
      question, 
      answer, 
      session.targetRole, 
      session.interviewType, 
      session.difficulty
    );

    // Save question and answer
    await prisma.interviewQuestion.create({
      data: {
        sessionId,
        question,
        answer,
        score: evaluation.score,
        feedback: evaluation.feedback,
        category
      }
    });

    // Check how many questions have been asked
    const previousQuestionsCount = await prisma.interviewQuestion.count({
      where: { sessionId }
    });

    // Let's make an interview consist of 5 questions
    if (previousQuestionsCount >= 5) {
      return {
        evaluation,
        done: true
      };
    }

    // Generate next question
    const pastQuestionsObj = await prisma.interviewQuestion.findMany({
      where: { sessionId },
      select: { question: true }
    });
    const pastQuestions = pastQuestionsObj.map(q => q.question);

    const user = await prisma.user.findUnique({ where: { id: userId } });
    const resumeAnalysis = await prisma.resumeAnalysis.findFirst({ where: { userId }, orderBy: { createdAt: 'desc' } });
    const githubAnalysis = await prisma.githubAnalysis.findFirst({ where: { userId }, orderBy: { createdAt: 'desc' } });
    const resumeSkills = resumeAnalysis?.skills || [];
    let githubSkills: string[] = [];
    if (githubAnalysis?.languages) {
        try {
            const parsedLangs = typeof githubAnalysis.languages === 'string' ? JSON.parse(githubAnalysis.languages) : githubAnalysis.languages;
            if (typeof parsedLangs === 'object' && parsedLangs !== null) githubSkills = Object.keys(parsedLangs);
        } catch (e) {}
    }

    const nextQuestion = await generateNextQuestion(
      session.targetRole, 
      session.interviewType, 
      session.difficulty, 
      resumeSkills, 
      githubSkills, 
      pastQuestions
    );

    return {
      evaluation,
      done: false,
      nextQuestion
    };
  }

  async endInterview(sessionId: string, userId: string) {
    const session = await prisma.interviewSession.findFirst({
      where: { id: sessionId, userId },
      include: { questions: true }
    });
    if (!session) throw new Error('Session not found');
    
    // We can end it even if not fully completed
    const questionsAndAnswers = session.questions.map(q => ({
      question: q.question,
      answer: q.answer || '',
      score: q.score || 0,
      feedback: q.feedback || ''
    }));

    let reportData = null;
    let overallScore = 0;
    
    if (questionsAndAnswers.length > 0) {
      reportData = await generateFinalReport(session.targetRole, session.interviewType, questionsAndAnswers);
      overallScore = reportData.overallScore;

      // Create InterviewReport record
      await prisma.interviewReport.create({
        data: {
          userId,
          overallScore: reportData.overallScore,
          feedbackSummary: reportData.feedbackSummary,
          detailedFeedback: {
            strengths: reportData.strengths,
            weaknesses: reportData.weaknesses,
            recommendedTopics: reportData.recommendedTopics,
            questions: questionsAndAnswers
          }
        }
      });
    }

    const duration = Math.floor((new Date().getTime() - session.startedAt.getTime()) / 1000);

    const updatedSession = await prisma.interviewSession.update({
      where: { id: sessionId },
      data: {
        endedAt: new Date(),
        duration,
        overallScore
      }
    });

    return {
      session: updatedSession,
      report: reportData
    };
  }

  async getHistory(userId: string) {
    const sessions = await prisma.interviewSession.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: { questions: true }
        }
      }
    });
    return sessions;
  }

  async getSessionDetails(sessionId: string, userId: string) {
    const session = await prisma.interviewSession.findFirst({
      where: { id: sessionId, userId },
      include: { questions: true }
    });
    if (!session) throw new Error('Session not found');
    return session;
  }
}

'use client';

import { useState, useEffect } from 'react';
import { 
  Mic, 
  Settings, 
  History, 
  Play, 
  Send,
  Loader2,
  CheckCircle,
  AlertCircle,
  Clock,
  Target,
  Award
} from 'lucide-react';
import { interviewService } from '@/services/interview.service';

type ViewState = 'setup' | 'active' | 'report' | 'history';

export default function MockInterviewPage() {
  const [view, setView] = useState<ViewState>('setup');
  const [isLoading, setIsLoading] = useState(false);
  
  // Setup State
  const [targetRole, setTargetRole] = useState('Frontend Developer');
  const [interviewType, setInterviewType] = useState('Technical Interview');
  const [difficulty, setDifficulty] = useState('Medium');

  // Active Session State
  const [sessionId, setSessionId] = useState('');
  const [currentQuestion, setCurrentQuestion] = useState<{question: string, category: string} | null>(null);
  const [answer, setAnswer] = useState('');
  const [questionCount, setQuestionCount] = useState(1);
  const [timeRemaining, setTimeRemaining] = useState(120); // 2 minutes per question

  // Report State
  const [report, setReport] = useState<any>(null);
  
  // History State
  const [history, setHistory] = useState<any[]>([]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (view === 'active' && timeRemaining > 0) {
      timer = setInterval(() => setTimeRemaining(prev => prev - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [view, timeRemaining]);

  const handleStart = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const res = await interviewService.startInterview({ targetRole, interviewType, difficulty });
      setSessionId(res.data.sessionId);
      setCurrentQuestion(res.data.question);
      setQuestionCount(1);
      setTimeRemaining(120);
      setView('active');
    } catch (error) {
      console.error('Failed to start interview', error);
    }
    setIsLoading(false);
  };

  const submitAnswer = async () => {
    if (!answer.trim() || !currentQuestion) return;
    
    setIsLoading(true);
    try {
      const res = await interviewService.answerQuestion({
        sessionId,
        question: currentQuestion.question,
        answer,
        category: currentQuestion.category
      });
      
      if (res.data.done) {
        await finishInterview();
      } else {
        setCurrentQuestion(res.data.nextQuestion);
        setAnswer('');
        setQuestionCount(prev => prev + 1);
        setTimeRemaining(120);
      }
    } catch (error) {
      console.error('Failed to submit answer', error);
    }
    setIsLoading(false);
  };

  const finishInterview = async () => {
    setIsLoading(true);
    try {
      const res = await interviewService.endInterview(sessionId);
      setReport(res.data.report);
      setView('report');
    } catch (error) {
      console.error('Failed to end interview', error);
    }
    setIsLoading(false);
  };

  const loadHistory = async () => {
    setIsLoading(true);
    try {
      const res = await interviewService.getHistory();
      setHistory(res.data);
      setView('history');
    } catch (error) {
      console.error('Failed to load history', error);
    }
    setIsLoading(false);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const renderSetup = () => (
    <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden border border-gray-100 dark:border-gray-700 animate-in fade-in slide-in-from-bottom-4">
      <div className="p-8 border-b border-gray-100 dark:border-gray-700 bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20">
        <div className="w-16 h-16 bg-white dark:bg-gray-800 rounded-2xl shadow-sm flex items-center justify-center mb-6">
          <Mic className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
        </div>
        <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-2">Configure Mock Interview</h2>
        <p className="text-gray-600 dark:text-gray-400">Our AI will generate tailored questions based on your profile and target role.</p>
      </div>

      <form onSubmit={handleStart} className="p-8 space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Target Role</label>
          <input
            type="text"
            required
            value={targetRole}
            onChange={e => setTargetRole(e.target.value)}
            className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-gray-900 dark:text-white"
            placeholder="e.g., Senior Full Stack Engineer"
          />
        </div>
        
        <div className="grid grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Interview Type</label>
            <select
              value={interviewType}
              onChange={e => setInterviewType(e.target.value)}
              className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-gray-900 dark:text-white"
            >
              <option>Technical Interview</option>
              <option>HR Interview</option>
              <option>Behavioral Interview</option>
              <option>System Design</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Difficulty</label>
            <select
              value={difficulty}
              onChange={e => setDifficulty(e.target.value)}
              className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-gray-900 dark:text-white"
            >
              <option>Beginner</option>
              <option>Medium</option>
              <option>Hard</option>
              <option>Expert</option>
            </select>
          </div>
        </div>

        <div className="pt-4 flex items-center justify-between">
          <button
            type="button"
            onClick={loadHistory}
            className="px-6 py-3 text-indigo-600 dark:text-indigo-400 font-medium hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded-xl transition-colors flex items-center"
          >
            <History className="w-5 h-5 mr-2" />
            View History
          </button>
          
          <button
            type="submit"
            disabled={isLoading}
            className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl transition-colors shadow-lg shadow-indigo-500/30 flex items-center disabled:opacity-70"
          >
            {isLoading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Play className="w-5 h-5 mr-2" />}
            Start Interview
          </button>
        </div>
      </form>
    </div>
  );

  const renderActive = () => (
    <div className="max-w-4xl mx-auto h-full flex flex-col animate-in fade-in">
      <div className="flex items-center justify-between mb-8 bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
        <div className="flex items-center space-x-4">
          <div className="flex items-center text-indigo-600 dark:text-indigo-400 font-semibold bg-indigo-50 dark:bg-indigo-900/30 px-4 py-2 rounded-lg">
            Question {questionCount} of 5
          </div>
          <span className="text-gray-500 dark:text-gray-400 text-sm">{currentQuestion?.category}</span>
        </div>
        
        <div className={`flex items-center font-mono text-lg font-bold px-4 py-2 rounded-lg ${
          timeRemaining < 30 ? 'text-red-600 bg-red-50 dark:bg-red-900/20' : 'text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-900'
        }`}>
          <Clock className="w-5 h-5 mr-2" />
          {formatTime(timeRemaining)}
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 p-8 flex-1 flex flex-col mb-6">
        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 leading-relaxed">
          {currentQuestion?.question}
        </h3>

        <div className="flex-1 flex flex-col min-h-[300px]">
          <label className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Your Answer</label>
          <textarea
            value={answer}
            onChange={e => setAnswer(e.target.value)}
            disabled={isLoading}
            placeholder="Type your answer here. Be as detailed as possible..."
            className="flex-1 w-full p-4 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-gray-900 dark:text-white resize-none"
          />
        </div>
      </div>

      <div className="flex justify-between items-center">
        <button
          onClick={finishInterview}
          disabled={isLoading}
          className="px-6 py-3 text-red-600 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:bg-red-50 dark:hover:bg-red-900/20 font-medium rounded-xl transition-colors disabled:opacity-50"
        >
          End Early
        </button>
        <button
          onClick={submitAnswer}
          disabled={isLoading || !answer.trim()}
          className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl transition-colors shadow-lg shadow-indigo-500/30 flex items-center disabled:opacity-50"
        >
          {isLoading ? (
            <Loader2 className="w-5 h-5 animate-spin mr-2" />
          ) : (
            <Send className="w-5 h-5 mr-2" />
          )}
          {questionCount === 5 ? 'Submit & Finish' : 'Submit Answer'}
        </button>
      </div>
    </div>
  );

  const renderReport = () => (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">Interview Report</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Review your performance and AI feedback</p>
        </div>
        <button
          onClick={() => setView('setup')}
          className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center"
        >
          <Settings className="w-4 h-4 mr-2" />
          New Interview
        </button>
      </div>

      {!report ? (
        <div className="p-8 text-center text-gray-500">No report data available. (Maybe you ended early without answering?)</div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col items-center justify-center text-center">
              <div className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-4">Overall Score</div>
              <div className="relative w-32 h-32 flex items-center justify-center rounded-full bg-indigo-50 dark:bg-indigo-900/20 mb-2">
                <span className="text-4xl font-black text-indigo-600 dark:text-indigo-400">{report.overallScore}</span>
              </div>
            </div>

            <div className="md:col-span-2 bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center">
                <Target className="w-5 h-5 text-indigo-500 mr-2" />
                Performance Summary
              </h3>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
                {report.feedbackSummary}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center text-green-600 dark:text-green-400">
                <CheckCircle className="w-5 h-5 mr-2" />
                Key Strengths
              </h3>
              <ul className="space-y-3">
                {report.strengths?.map((str: string, i: number) => (
                  <li key={i} className="flex items-start">
                    <span className="w-1.5 h-1.5 bg-green-500 rounded-full mt-2 mr-3 flex-shrink-0" />
                    <span className="text-gray-700 dark:text-gray-300">{str}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center text-orange-600 dark:text-orange-400">
                <AlertCircle className="w-5 h-5 mr-2" />
                Areas to Improve
              </h3>
              <ul className="space-y-3">
                {report.weaknesses?.map((weak: string, i: number) => (
                  <li key={i} className="flex items-start">
                    <span className="w-1.5 h-1.5 bg-orange-500 rounded-full mt-2 mr-3 flex-shrink-0" />
                    <span className="text-gray-700 dark:text-gray-300">{weak}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {report.recommendedTopics && report.recommendedTopics.length > 0 && (
            <div className="bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 rounded-2xl p-6 border border-indigo-100 dark:border-indigo-800/50">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center">
                <Award className="w-5 h-5 text-indigo-600 dark:text-indigo-400 mr-2" />
                Recommended Study Topics
              </h3>
              <div className="flex flex-wrap gap-2">
                {report.recommendedTopics.map((topic: string, i: number) => (
                  <span key={i} className="px-4 py-2 bg-white dark:bg-gray-800 rounded-lg text-indigo-700 dark:text-indigo-300 font-medium shadow-sm border border-indigo-100 dark:border-indigo-800">
                    {topic}
                  </span>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );

  const renderHistory = () => (
    <div className="max-w-5xl mx-auto space-y-6 animate-in fade-in">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">Interview History</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Review your past mock interviews</p>
        </div>
        <button
          onClick={() => setView('setup')}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors shadow-sm"
        >
          New Interview
        </button>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 dark:bg-gray-900/50 text-gray-500 dark:text-gray-400 text-xs uppercase font-semibold">
            <tr>
              <th className="px-6 py-4">Role</th>
              <th className="px-6 py-4">Type & Difficulty</th>
              <th className="px-6 py-4">Date</th>
              <th className="px-6 py-4">Score</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {history.length === 0 ? (
              <tr><td colSpan={4} className="px-6 py-8 text-center text-gray-500">No interviews found.</td></tr>
            ) : history.map((session, i) => (
              <tr key={i} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                <td className="px-6 py-4">
                  <div className="font-bold text-gray-900 dark:text-white">{session.targetRole}</div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">{session._count?.questions} questions answered</div>
                </td>
                <td className="px-6 py-4">
                  <span className="inline-block px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">{session.interviewType}</span>
                  <br/>
                  <span className="inline-block px-2 py-1 bg-indigo-50 dark:bg-indigo-900/30 rounded text-xs font-medium text-indigo-700 dark:text-indigo-300">{session.difficulty}</span>
                </td>
                <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">
                  {new Date(session.createdAt).toLocaleDateString()}
                </td>
                <td className="px-6 py-4">
                  {session.overallScore ? (
                    <div className="flex items-center">
                      <span className={`font-bold ${session.overallScore >= 80 ? 'text-green-600 dark:text-green-400' : session.overallScore >= 60 ? 'text-orange-500' : 'text-red-500'}`}>
                        {session.overallScore} / 100
                      </span>
                    </div>
                  ) : (
                    <span className="text-gray-400 text-sm italic">Incomplete</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen py-8 px-4">
      {view === 'setup' && renderSetup()}
      {view === 'active' && renderActive()}
      {view === 'report' && renderReport()}
      {view === 'history' && renderHistory()}
    </div>
  );
}

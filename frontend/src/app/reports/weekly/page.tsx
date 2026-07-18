'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, FileText, Github, Award, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function WeeklyReportPage() {
  const [report, setReport] = useState<any>(null);

  useEffect(() => {
    // In a real app, fetch from /api/reports/weekly
    setReport({
      id: 'r1',
      startDate: new Date(Date.now() - 7 * 86400000).toISOString(),
      endDate: new Date().toISOString(),
      learningProgress: { modulesCompleted: 3, hoursSpent: 8.5 },
      resumeScoreChange: 12,
      githubGrowth: { newRepos: 2, commits: 34 },
      skillImprovements: ['React Server Components', 'Tailwind CSS', 'PostgreSQL'],
      jobReadinessChange: 5,
      recommendedNextSteps: [
        'Complete the Advanced Next.js module',
        'Apply for 5 Junior Frontend Roles',
        'Take a Mock Interview for React Developer'
      ]
    });
  }, []);

  if (!report) return <div className="p-8 text-center text-muted-foreground">Loading your weekly AI report...</div>;

  return (
    <div className="container mx-auto p-6 max-w-5xl">
      <div className="flex justify-between items-center mb-8 border-b pb-6">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <TrendingUp className="w-8 h-8 text-primary" /> Weekly Progress Report
          </h1>
          <p className="text-muted-foreground mt-2">
            {new Date(report.startDate).toLocaleDateString()} - {new Date(report.endDate).toLocaleDateString()}
          </p>
        </div>
        <Button variant="outline">Download PDF</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-card p-6 rounded-xl border flex items-center gap-4">
          <div className="p-3 bg-primary/10 rounded-lg text-primary">
            <FileText className="w-8 h-8" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Resume Score</p>
            <p className="text-2xl font-bold text-green-500">+{report.resumeScoreChange} Points</p>
          </div>
        </motion.div>

        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.1 }} className="bg-card p-6 rounded-xl border flex items-center gap-4">
          <div className="p-3 bg-primary/10 rounded-lg text-primary">
            <Github className="w-8 h-8" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">GitHub Commits</p>
            <p className="text-2xl font-bold">+{report.githubGrowth.commits}</p>
          </div>
        </motion.div>

        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.2 }} className="bg-card p-6 rounded-xl border flex items-center gap-4">
          <div className="p-3 bg-primary/10 rounded-lg text-primary">
            <Award className="w-8 h-8" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Job Readiness</p>
            <p className="text-2xl font-bold text-green-500">+{report.jobReadinessChange}%</p>
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-card p-6 rounded-xl border">
          <h2 className="text-xl font-bold mb-4">Skills Improved</h2>
          <div className="flex flex-wrap gap-2">
            {report.skillImprovements.map((skill: string, index: number) => (
              <span key={index} className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-medium">
                {skill}
              </span>
            ))}
          </div>
        </div>

        <div className="bg-card p-6 rounded-xl border">
          <h2 className="text-xl font-bold mb-4">Recommended Next Steps</h2>
          <ul className="space-y-3">
            {report.recommendedNextSteps.map((step: string, index: number) => (
              <li key={index} className="flex items-start gap-3">
                <ArrowRight className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                <span>{step}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

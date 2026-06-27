'use client';

import { useState, useEffect } from 'react';
import { skillGapService, SkillGapResult } from '@/services/skillGapService';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Target, Loader2, AlertCircle } from 'lucide-react';
import { SkillGapReport } from '@/components/dashboard/skill-gap/SkillGapReport';

export default function SkillGapPage() {
  const [report, setReport] = useState<SkillGapResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [targetRole, setTargetRole] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchLatestReport();
  }, []);

  const fetchLatestReport = async () => {
    try {
      const data = await skillGapService.getLatestReport();
      if (data) setReport(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetRole.trim()) return;

    setAnalyzing(true);
    setError('');
    
    try {
      const result = await skillGapService.analyze(targetRole);
      setReport(result);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || 'Failed to analyze skill gap. Make sure you have uploaded a resume or connected GitHub.');
    } finally {
      setAnalyzing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (report) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Skill Gap Analysis</h1>
            <p className="text-muted-foreground mt-2">
              Your personalized roadmap to become a <span className="font-semibold text-primary">{report.targetRole}</span>
            </p>
          </div>
          <div className="mt-4 sm:mt-0 flex gap-2">
            <Button variant="outline" onClick={() => setReport(null)}>
              New Analysis
            </Button>
            <Button onClick={() => window.print()}>
              Download PDF
            </Button>
          </div>
        </div>
        
        <SkillGapReport report={report} />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto mt-10">
      <Card className="shadow-lg border-primary/20">
        <CardHeader className="text-center space-y-2">
          <div className="mx-auto bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mb-4">
            <Target className="w-8 h-8 text-primary" />
          </div>
          <CardTitle className="text-3xl">AI Skill Gap Analysis</CardTitle>
          <CardDescription className="text-lg">
            Enter your dream role, and our AI will compare your current skills against industry requirements to build your learning roadmap.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAnalyze} className="space-y-6 mt-4">
            <div className="space-y-2">
              <label htmlFor="role" className="text-sm font-medium">Target Role</label>
              <Input
                id="role"
                placeholder="e.g. Senior Full Stack Developer, Data Scientist..."
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className="text-lg py-6"
                disabled={analyzing}
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 text-red-500 bg-red-500/10 p-3 rounded-md text-sm">
                <AlertCircle className="w-4 h-4" />
                <p>{error}</p>
              </div>
            )}

            <Button 
              type="submit" 
              className="w-full text-lg py-6" 
              disabled={!targetRole.trim() || analyzing}
            >
              {analyzing ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Analyzing Skills...
                </>
              ) : (
                'Generate AI Roadmap'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

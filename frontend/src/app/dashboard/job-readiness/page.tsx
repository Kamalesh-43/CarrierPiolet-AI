"use client";

import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { JobReadinessData, jobReadinessService } from '@/services/jobReadiness.service';
import { CircularReadinessGauge, ReadinessBarChart, ReadinessRadarChart } from '@/components/analytics/ReadinessCharts';
import { Loader2, AlertCircle, RefreshCw, Trophy, ArrowRight, Brain, Target, Star } from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';

export default function JobReadinessPage() {
  const [data, setData] = useState<JobReadinessData | null>(null);
  const [loading, setLoading] = useState(true);
  const [calculating, setCalculating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchLatestReadiness();
  }, []);

  const fetchLatestReadiness = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await jobReadinessService.getLatestReadiness();
      if (res.success && res.data) {
        setData(res.data);
      }
    } catch (err: any) {
      if (err.response?.status === 404) {
        // No data yet
        setData(null);
      } else {
        setError(err.response?.data?.message || 'Failed to fetch job readiness data.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCalculate = async () => {
    try {
      setCalculating(true);
      setError(null);
      const res = await jobReadinessService.calculateReadiness();
      if (res.success && res.data) {
        setData(res.data);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to calculate job readiness.');
    } finally {
      setCalculating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <p className="text-muted-foreground animate-pulse">Loading your career analytics...</p>
      </div>
    );
  }

  if (!data && !calculating && !error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6 text-center max-w-md mx-auto px-4">
        <div className="p-6 rounded-full bg-primary/10">
          <Trophy className="w-12 h-12 text-primary" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold tracking-tight">No Readiness Data Yet</h2>
          <p className="text-muted-foreground">
            Generate your first Job Readiness Score based on your resume, github, projects, and interviews to see where you stand.
          </p>
        </div>
        <Button onClick={handleCalculate} size="lg" className="w-full sm:w-auto">
          Calculate My Score
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8 p-4 md:p-8 pt-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent">
            AI Job Readiness Score
          </h2>
          <p className="text-muted-foreground mt-1">
            Comprehensive career analytics based on your platform activity.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/dashboard/analytics">
            <Button variant="outline">
              Detailed Analytics <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </Link>
          <Button onClick={handleCalculate} disabled={calculating}>
            {calculating ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <RefreshCw className="w-4 h-4 mr-2" />
            )}
            Recalculate
          </Button>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-4 text-red-600 bg-red-100 border border-red-200 rounded-md">
          <AlertCircle className="h-4 w-4" />
          <div className="flex flex-col">
            <span className="font-semibold text-sm">Error</span>
            <span className="text-sm">{error}</span>
          </div>
        </div>
      )}

      {calculating && !data && (
         <div className="flex flex-col items-center justify-center py-20 space-y-4">
           <Loader2 className="w-8 h-8 animate-spin text-primary" />
           <p className="text-muted-foreground">Analyzing your career profile...</p>
         </div>
      )}

      {data && !calculating && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          {/* Main Score Card */}
          <Card className="lg:col-span-1 border-primary/20 bg-gradient-to-br from-background to-primary/5 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
               <Brain className="w-32 h-32" />
            </div>
            <CardHeader className="text-center pb-2">
              <CardTitle>Overall Readiness</CardTitle>
              <CardDescription>Your comprehensive career score</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center space-y-6">
              <CircularReadinessGauge score={data.overallScore} />
              
              <div className="text-center space-y-1">
                <div className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-primary text-primary-foreground">
                  {data.readinessLevel}
                </div>
                <p className="text-sm text-muted-foreground pt-2">
                  Last updated: {new Date(data.createdAt).toLocaleDateString()}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Breakdown Radar */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Score Breakdown</CardTitle>
              <CardDescription>Visual balance of your career metrics</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-center">
              <ReadinessRadarChart data={data} />
            </CardContent>
          </Card>

          {/* AI Insights - Strengths */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Star className="w-5 h-5 text-green-500" />
                Key Strengths
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {data.strengths.map((str, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm">
                    <span className="mt-1 flex-shrink-0 w-1.5 h-1.5 rounded-full bg-green-500" />
                    <span>{str}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* AI Insights - Weaknesses */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5 text-yellow-500" />
                Areas for Improvement
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {data.weaknesses.map((weak, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm">
                    <span className="mt-1 flex-shrink-0 w-1.5 h-1.5 rounded-full bg-yellow-500" />
                    <span>{weak}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* AI Insights - Recommendations */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ArrowRight className="w-5 h-5 text-blue-500" />
                Next Steps
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {data.recommendations.map((rec, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm">
                    <span className="mt-1 flex-shrink-0 w-1.5 h-1.5 rounded-full bg-blue-500" />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

        </motion.div>
      )}
    </div>
  );
}

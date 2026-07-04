"use client";

import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { JobReadinessData, jobReadinessService } from '@/services/jobReadiness.service';
import { ReadinessBarChart, ReadinessRadarChart, CircularReadinessGauge } from '@/components/analytics/ReadinessCharts';
import { Loader2, ArrowLeft, TrendingUp } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';

export default function CareerAnalyticsPage() {
  const [data, setData] = useState<JobReadinessData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLatestReadiness = async () => {
      try {
        const res = await jobReadinessService.getLatestReadiness();
        if (res.success && res.data) {
          setData(res.data);
        }
      } catch (err) {
        console.error('Failed to fetch data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchLatestReadiness();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-4">
        <h2 className="text-2xl font-bold">No Analytics Available</h2>
        <p className="text-muted-foreground">Please generate your Job Readiness Score first.</p>
        <Link href="/dashboard/job-readiness">
          <Button>Go to Job Readiness</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 p-4 md:p-8 pt-6 max-w-7xl mx-auto">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/job-readiness">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Career Analytics</h2>
          <p className="text-muted-foreground mt-1">Deep dive into your professional metrics.</p>
        </div>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid gap-6 md:grid-cols-2"
      >
        <Card className="col-span-full md:col-span-1">
          <CardHeader>
            <CardTitle>Score Breakdown (Bar)</CardTitle>
            <CardDescription>Detailed view of each module's contribution</CardDescription>
          </CardHeader>
          <CardContent>
            <ReadinessBarChart data={data} />
          </CardContent>
        </Card>

        <Card className="col-span-full md:col-span-1">
          <CardHeader>
            <CardTitle>Score Balance (Radar)</CardTitle>
            <CardDescription>Identifying your strengths across domains</CardDescription>
          </CardHeader>
          <CardContent>
            <ReadinessRadarChart data={data} />
          </CardContent>
        </Card>

        <Card className="col-span-full">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              Detailed Action Plan
            </CardTitle>
          </CardHeader>
          <CardContent className="grid md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold text-lg text-primary mb-2">Priority Focus</h4>
                <p className="text-muted-foreground bg-primary/5 p-4 rounded-lg border border-primary/10">
                  {/* For this demo, generating a dynamic priority based on lowest score */}
                  {data.resumeScore < 50 ? "Your resume score is low. Focus on updating your profile." :
                   data.githubScore < 50 ? "Your GitHub activity needs improvement. Start pushing code regularly." :
                   data.skillGapScore < 50 ? "You have significant skill gaps. Follow your roadmap." :
                   "Keep building projects and practicing interviews to reach Industry Ready status."}
                </p>
              </div>

              <div>
                <h4 className="font-semibold text-lg text-primary mb-2">Interview Prep</h4>
                <p className="text-muted-foreground border p-4 rounded-lg">
                  {data.interviewScore < 60 ? "Schedule more mock interviews to build confidence." : "Your interview skills are solid. Focus on advanced topics."}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 border rounded-lg bg-card">
                <span className="font-medium">Estimated Time to Ready</span>
                <span className="text-primary font-bold">2-3 Months</span>
              </div>
              <div className="flex items-center justify-between p-4 border rounded-lg bg-card">
                <span className="font-medium">Target Readiness Level</span>
                <span className="text-green-500 font-bold">Industry Ready</span>
              </div>
              <div className="flex items-center justify-between p-4 border rounded-lg bg-card">
                <span className="font-medium">Current Status</span>
                <span className="text-blue-500 font-bold">{data.readinessLevel}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

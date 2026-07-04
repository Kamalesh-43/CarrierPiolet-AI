"use client";

import React from 'react';
import { 
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend
} from 'recharts';
import { JobReadinessData } from '@/services/jobReadiness.service';

interface ChartProps {
  data: JobReadinessData;
}

export const ReadinessRadarChart = ({ data }: ChartProps) => {
  const chartData = [
    { subject: 'Resume', A: data.resumeScore, fullMark: 100 },
    { subject: 'GitHub', A: data.githubScore, fullMark: 100 },
    { subject: 'Skill Gap', A: data.skillGapScore, fullMark: 100 },
    { subject: 'Roadmap', A: data.roadmapScore, fullMark: 100 },
    { subject: 'Projects', A: data.projectScore, fullMark: 100 },
    { subject: 'Interview', A: data.interviewScore, fullMark: 100 },
    { subject: 'Certs', A: data.certificationScore, fullMark: 100 },
  ];

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData}>
          <PolarGrid />
          <PolarAngleAxis dataKey="subject" />
          <PolarRadiusAxis angle={30} domain={[0, 100]} />
          <Radar name="Score" dataKey="A" stroke="#8884d8" fill="#8884d8" fillOpacity={0.6} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
};

export const ReadinessBarChart = ({ data }: ChartProps) => {
  const chartData = [
    { name: 'Resume', Score: data.resumeScore },
    { name: 'GitHub', Score: data.githubScore },
    { name: 'Skill Gap', Score: data.skillGapScore },
    { name: 'Roadmap', Score: data.roadmapScore },
    { name: 'Projects', Score: data.projectScore },
    { name: 'Interview', Score: data.interviewScore },
    { name: 'Certs', Score: data.certificationScore },
  ];

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          margin={{ top: 20, right: 30, left: 0, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
          <XAxis dataKey="name" />
          <YAxis domain={[0, 100]} />
          <Tooltip 
            contentStyle={{ backgroundColor: 'hsl(var(--background))', borderColor: 'hsl(var(--border))' }}
            itemStyle={{ color: 'hsl(var(--foreground))' }}
          />
          <Bar dataKey="Score" fill="#3b82f6" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export const CircularReadinessGauge = ({ score }: { score: number }) => {
  // A simple SVG circular gauge
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  let color = 'text-red-500';
  if (score >= 75) color = 'text-green-500';
  else if (score >= 50) color = 'text-yellow-500';

  return (
    <div className="relative flex items-center justify-center w-40 h-40">
      <svg className="w-full h-full transform -rotate-90">
        <circle
          className="text-muted/20"
          strokeWidth="12"
          stroke="currentColor"
          fill="transparent"
          r={radius}
          cx="80"
          cy="80"
        />
        <circle
          className={color}
          strokeWidth="12"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          stroke="currentColor"
          fill="transparent"
          r={radius}
          cx="80"
          cy="80"
        />
      </svg>
      <div className="absolute flex flex-col items-center justify-center text-center">
        <span className="text-3xl font-bold">{score}</span>
        <span className="text-xs text-muted-foreground">/ 100</span>
      </div>
    </div>
  );
};

'use client';

import { SkillGapResult } from '@/services/skillGapService';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import { Target, AlertTriangle, CheckCircle, Clock, BookOpen, Briefcase } from 'lucide-react';
import { 
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';

interface Props {
  report: SkillGapResult;
}

export function SkillGapReport({ report }: Props) {
  // Mock data for Radar chart (comparing Current vs Required skills)
  const radarData = [
    { subject: 'Frontend', A: report.resumeSkills.length > 2 ? 80 : 40, fullMark: 100 },
    { subject: 'Backend', A: report.resumeSkills.length > 4 ? 75 : 30, fullMark: 100 },
    { subject: 'Database', A: report.githubSkills.length > 2 ? 85 : 50, fullMark: 100 },
    { subject: 'DevOps', A: report.resumeSkills.length > 5 ? 60 : 20, fullMark: 100 },
    { subject: 'System Design', A: 45, fullMark: 100 },
  ];

  // Pie chart for Career Readiness
  const readinessData = [
    { name: 'Ready', value: report.careerReadiness },
    { name: 'Gap', value: 100 - report.careerReadiness },
  ];
  const COLORS = ['#10b981', '#f3f4f6'];

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const item = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1 }
  };

  return (
    <motion.div 
      variants={container}
      initial="hidden"
      animate="show"
      className="grid gap-6 md:grid-cols-2"
    >
      {/* Career Readiness Gauge */}
      <motion.div variants={item}>
        <Card className="h-full">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-primary" />
              Career Readiness
            </CardTitle>
            <CardDescription>Your alignment with {report.targetRole}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center relative h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={readinessData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  startAngle={180}
                  endAngle={0}
                  dataKey="value"
                  stroke="none"
                >
                  {readinessData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute flex flex-col items-center justify-center top-[45%]">
              <span className="text-4xl font-bold text-emerald-500">{report.careerReadiness}%</span>
              <span className="text-sm text-muted-foreground mt-1">Match</span>
            </div>
            <div className="mt-[-40px] flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="w-4 h-4" />
              Estimated time to goal: <span className="font-medium text-foreground">{report.estimatedDuration}</span>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Skill Profile Radar */}
      <motion.div variants={item}>
        <Card className="h-full">
          <CardHeader>
            <CardTitle>Skill Profile</CardTitle>
            <CardDescription>Current skill distribution vs market standards</CardDescription>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                <PolarGrid />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 12 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} />
                <Radar name="Current Skills" dataKey="A" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.4} />
              </RadarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </motion.div>

      {/* Missing Skills */}
      <motion.div variants={item} className="md:col-span-2">
        <Card className="border-rose-500/20 bg-rose-500/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-rose-500">
              <AlertTriangle className="h-5 w-5" />
              Critical Missing Skills
            </CardTitle>
            <CardDescription>Skills required for the role that you currently lack</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {report.missingSkills.length > 0 ? (
              report.missingSkills.map((skill, i) => (
                <Badge key={i} variant="destructive" className="px-3 py-1 text-sm">{skill}</Badge>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No critical missing skills found. Great job!</p>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Recommended Learning */}
      <motion.div variants={item}>
        <Card className="h-full">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-blue-500" />
              Recommended Technologies
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {report.recommendedSkills.map((skill, i) => (
                <li key={i} className="flex items-start gap-3 text-sm">
                  <CheckCircle className="h-5 w-5 text-blue-500 shrink-0" />
                  <span>{skill}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </motion.div>

      {/* Recommended Certifications & Projects */}
      <motion.div variants={item}>
        <Card className="h-full">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-purple-500" />
              Actionable Next Steps
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h4 className="font-semibold text-sm mb-3 text-muted-foreground uppercase tracking-wider">Suggested Projects</h4>
              <ul className="space-y-3">
                {report.recommendedProjects.map((project, i) => (
                  <li key={i} className="flex flex-col gap-1 text-sm p-3 bg-muted rounded-md">
                    <span className="font-medium">{project}</span>
                  </li>
                ))}
              </ul>
            </div>
            {report.recommendedCertifications.length > 0 && (
              <div>
                <h4 className="font-semibold text-sm mb-3 text-muted-foreground uppercase tracking-wider">Valuable Certifications</h4>
                <div className="flex flex-wrap gap-2">
                  {report.recommendedCertifications.map((cert, i) => (
                    <Badge key={i} variant="secondary" className="bg-purple-500/10 text-purple-600 hover:bg-purple-500/20">{cert}</Badge>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}

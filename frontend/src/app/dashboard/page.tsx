import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, Code, Target, Briefcase, Activity, TrendingUp, Calendar, Zap, ArrowRight } from 'lucide-react';

export const metadata = {
  title: 'Dashboard | AI Road',
  description: 'Your AI Road Dashboard',
};

const metrics = [
  { title: 'Resume Score', value: '85/100', description: 'Requires ATS optimization', icon: FileText, color: 'text-blue-500', href: '/dashboard/resume' },
  { title: 'GitHub Score', value: '78/100', description: 'Strong open source activity', icon: Code, color: 'text-indigo-500', href: '/dashboard/github' },
  { title: 'Skill Gap', value: '3 Missing', description: 'React, Node.js, System Design', icon: Target, color: 'text-orange-500', href: '/dashboard/skill-gap' },
  { title: 'Roadmap Progress', value: '45%', description: '3 modules remaining', icon: TrendingUp, color: 'text-emerald-500', href: '/dashboard/roadmap' },
  { title: 'Interview Score', value: 'B+', description: 'Good communication, needs DSA practice', icon: Activity, color: 'text-purple-500', href: '/dashboard/mock-interview' },
  { title: 'Job Readiness', value: '72%', description: 'Almost ready for Mid-level', icon: Briefcase, color: 'text-rose-500', href: '/dashboard/job-readiness' },
];

export default function DashboardPage() {
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-10">
      
      {/* Header */}
      <div>
        <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">Dashboard</h1>
        <p className="text-lg text-gray-500 dark:text-gray-400 mt-2">
          Welcome back! Here is a comprehensive overview of your career progression.
        </p>
      </div>
      
      {/* Metrics Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {metrics.map((card, index) => (
          <Link key={index} href={card.href} className="group block focus:outline-none focus:ring-2 focus:ring-primary rounded-xl">
            <Card className="h-full hover:shadow-lg hover:border-primary/40 transition-all duration-300 border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 cursor-pointer">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-sm font-semibold text-gray-600 dark:text-gray-300 group-hover:text-primary transition-colors">
                  {card.title}
                </CardTitle>
                <div className={`p-2 rounded-full bg-gray-50 dark:bg-gray-800 ${card.color} group-hover:scale-110 transition-transform`}>
                  <card.icon className="h-5 w-5" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">{card.value}</div>
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                    {card.description}
                  </p>
                  <ArrowRight className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
      
      {/* Secondary Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        
        {/* Main Chart Area */}
        <Link href="/dashboard/analytics" className="lg:col-span-2 group block focus:outline-none">
          <Card className="min-h-[350px] flex flex-col justify-center items-center text-gray-400 dark:text-gray-600 border-dashed border-2 hover:border-primary/50 bg-gray-50 dark:bg-gray-900/50 hover:bg-muted/30 transition-all cursor-pointer p-6">
            <TrendingUp className="w-12 h-12 mb-4 text-gray-300 dark:text-gray-700 group-hover:text-primary group-hover:scale-110 transition-all" />
            <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 group-hover:text-primary transition-colors">Progress Analytics Chart</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">Click to view comprehensive job readiness & skill analytics.</p>
          </Card>
        </Link>
        
        {/* Quick Actions & Tasks */}
        <div className="space-y-6">
          <Card className="border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-semibold flex items-center">
                <Zap className="w-5 h-5 mr-2 text-yellow-500" />
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Link 
                href="/dashboard/resume"
                className="block w-full text-left px-4 py-2.5 text-sm font-medium text-indigo-700 bg-indigo-50 rounded-lg hover:bg-indigo-100 dark:bg-indigo-900/30 dark:text-indigo-300 transition-colors"
              >
                Update Resume →
              </Link>
              <Link 
                href="/dashboard/github"
                className="block w-full text-left px-4 py-2.5 text-sm font-medium text-emerald-700 bg-emerald-50 rounded-lg hover:bg-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-300 transition-colors"
              >
                Refresh GitHub Stats →
              </Link>
              <Link 
                href="/dashboard/mock-interview"
                className="block w-full text-left px-4 py-2.5 text-sm font-medium text-purple-700 bg-purple-50 rounded-lg hover:bg-purple-100 dark:bg-purple-900/30 dark:text-purple-300 transition-colors"
              >
                Start Mock Interview →
              </Link>
            </CardContent>
          </Card>

          <Card className="border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-semibold flex items-center">
                <Calendar className="w-5 h-5 mr-2 text-blue-500" />
                Upcoming Tasks
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start">
                <div className="w-2 h-2 mt-1.5 rounded-full bg-blue-500 mr-3 shrink-0"></div>
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">Complete System Design Module</p>
                  <p className="text-xs text-gray-500">Due Today</p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="w-2 h-2 mt-1.5 rounded-full bg-orange-500 mr-3 shrink-0"></div>
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">Apply for 5 Frontend Roles</p>
                  <p className="text-xs text-gray-500">Tomorrow</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}

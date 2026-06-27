import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, Code, Target, Briefcase, Activity, TrendingUp, Calendar, Zap } from 'lucide-react';

export const metadata = {
  title: 'Dashboard | AI Road',
  description: 'Your AI Road Dashboard',
};

const metrics = [
  { title: 'Resume Score', value: '85/100', description: 'Requires ATS optimization', icon: FileText, color: 'text-blue-500' },
  { title: 'GitHub Score', value: '78/100', description: 'Strong open source activity', icon: Code, color: 'text-indigo-500' },
  { title: 'Skill Gap', value: '3 Missing', description: 'React, Node.js, System Design', icon: Target, color: 'text-orange-500' },
  { title: 'Roadmap Progress', value: '45%', description: '3 modules remaining', icon: TrendingUp, color: 'text-emerald-500' },
  { title: 'Interview Score', value: 'B+', description: 'Good communication, needs DSA practice', icon: Activity, color: 'text-purple-500' },
  { title: 'Job Readiness', value: '72%', description: 'Almost ready for Mid-level', icon: Briefcase, color: 'text-rose-500' },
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
          <Card key={index} className="hover:shadow-lg transition-all duration-300 border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-semibold text-gray-600 dark:text-gray-300">
                {card.title}
              </CardTitle>
              <div className={`p-2 rounded-full bg-gray-50 dark:bg-gray-800 ${card.color}`}>
                <card.icon className="h-5 w-5" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">{card.value}</div>
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                {card.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
      
      {/* Secondary Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        
        {/* Main Chart Area */}
        <Card className="lg:col-span-2 min-h-[350px] flex flex-col justify-center items-center text-gray-400 dark:text-gray-600 border-dashed border-2 bg-gray-50 dark:bg-gray-900/50">
          <TrendingUp className="w-12 h-12 mb-4 text-gray-300 dark:text-gray-700" />
          <h3 className="text-lg font-semibold text-gray-500 dark:text-gray-400">Progress Analytics Chart</h3>
          <p className="text-sm">Detailed visualization coming soon.</p>
        </Card>
        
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
              <button className="w-full text-left px-4 py-2 text-sm font-medium text-indigo-700 bg-indigo-50 rounded-lg hover:bg-indigo-100 dark:bg-indigo-900/30 dark:text-indigo-300 transition-colors">
                Update Resume
              </button>
              <button className="w-full text-left px-4 py-2 text-sm font-medium text-emerald-700 bg-emerald-50 rounded-lg hover:bg-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-300 transition-colors">
                Refresh GitHub Stats
              </button>
              <button className="w-full text-left px-4 py-2 text-sm font-medium text-purple-700 bg-purple-50 rounded-lg hover:bg-purple-100 dark:bg-purple-900/30 dark:text-purple-300 transition-colors">
                Start Mock Interview
              </button>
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

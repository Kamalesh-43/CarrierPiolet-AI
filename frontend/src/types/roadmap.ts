export interface DailyTask {
  week: number;
  day: number;
  task: string;
  completed: boolean;
}

export interface WeeklyPlan {
  week: number;
  title: string;
  topics: string[];
}

export interface RecommendedResource {
  title: string;
  type: string;
  link: string;
}

export interface RecommendedProject {
  title: string;
  description: string;
  difficulty: string;
}

export interface Roadmap {
  id: string;
  userId: string;
  targetRole: string;
  durationWeeks: number;
  weeklyPlan: WeeklyPlan[];
  dailyTasks: DailyTask[];
  recommendedResources: RecommendedResource[];
  recommendedProjects: RecommendedProject[];
  progress: number;
  status: 'IN_PROGRESS' | 'COMPLETED' | 'ABANDONED';
  createdAt: string;
  updatedAt: string;
}

import React from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Clock, Download, CheckCircle, Github, Rocket, ArrowRight } from 'lucide-react';
import { ProjectRecommendation } from '@/services/project.service';

interface ProjectCardProps {
  project: ProjectRecommendation;
  onUpdateStatus: (id: string, status: string) => void;
  onDelete: (id: string) => void;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({ project, onUpdateStatus, onDelete }) => {
  
  const getDifficultyColor = (diff: string) => {
    switch (diff.toLowerCase()) {
      case 'beginner': return 'bg-green-500/10 text-green-700 hover:bg-green-500/20 border-green-500/20';
      case 'intermediate': return 'bg-amber-500/10 text-amber-700 hover:bg-amber-500/20 border-amber-500/20';
      case 'advanced': return 'bg-rose-500/10 text-rose-700 hover:bg-rose-500/20 border-rose-500/20';
      default: return 'bg-blue-500/10 text-blue-700 hover:bg-blue-500/20 border-blue-500/20';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'NOT_STARTED': return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';
      case 'IN_PROGRESS': return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400';
      case 'COMPLETED': return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  return (
    <Card className="flex flex-col h-full overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1 group">
      <CardHeader className="pb-4">
        <div className="flex justify-between items-start mb-2">
          <Badge variant="outline" className={getDifficultyColor(project.difficulty)}>
            {project.difficulty}
          </Badge>
          <Badge variant="secondary" className={getStatusColor(project.status)}>
            {project.status.replace('_', ' ')}
          </Badge>
        </div>
        <CardTitle className="text-xl font-bold line-clamp-2">{project.title}</CardTitle>
        <CardDescription className="text-sm mt-2 line-clamp-3">
          {project.description}
        </CardDescription>
      </CardHeader>
      
      <CardContent className="flex-1 pb-4">
        <div className="flex items-center text-sm text-muted-foreground mb-4">
          <Clock className="w-4 h-4 mr-1" />
          <span>{project.estimatedDuration}</span>
        </div>
        
        <div className="space-y-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Tech Stack</p>
            <div className="flex flex-wrap gap-1.5">
              {project.technologies.map(tech => (
                <Badge key={tech} variant="secondary" className="text-xs font-normal">
                  {tech}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
      
      <CardFooter className="pt-4 border-t bg-muted/10 flex justify-between gap-2">
        {project.status === 'NOT_STARTED' && (
          <Button 
            className="w-full" 
            variant="default"
            onClick={() => onUpdateStatus(project.id, 'IN_PROGRESS')}
          >
            Start Project <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        )}
        {project.status === 'IN_PROGRESS' && (
          <Button 
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white" 
            onClick={() => onUpdateStatus(project.id, 'COMPLETED')}
          >
            Mark Completed <CheckCircle className="w-4 h-4 ml-2" />
          </Button>
        )}
        {project.status === 'COMPLETED' && (
          <Button 
            className="w-full" 
            variant="outline"
            disabled
          >
            Completed <CheckCircle className="w-4 h-4 ml-2 text-emerald-500" />
          </Button>
        )}
      </CardFooter>
    </Card>
  );
};

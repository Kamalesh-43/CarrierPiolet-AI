'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import { projectService, ProjectRecommendation } from '@/services/project.service';
import { ProjectCard } from '@/components/projects/ProjectCard';
import { Button } from '@/components/ui/button';
import { Loader2, Plus, Sparkles } from 'lucide-react';

export default function ProjectsPage() {
  const { user } = useAuthStore();
  const [projects, setProjects] = useState<ProjectRecommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const data = await projectService.getProjects();
      setProjects(data);
    } catch (error) {
      console.error('Failed to fetch projects', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async () => {
    try {
      setGenerating(true);
      // Mocking input data for now. In a real scenario, this would come from a modal/form
      // or from the user's stored profile data/skill gap analysis.
      await projectService.generateRecommendations({
        targetRole: user?.targetRole || 'Full Stack Developer',
        currentSkills: ['HTML', 'CSS', 'JavaScript', 'React'],
        missingSkills: ['Node.js', 'PostgreSQL', 'Docker'],
        experienceLevel: 'Intermediate',
      });
      await fetchProjects();
    } catch (error) {
      console.error('Failed to generate projects', error);
    } finally {
      setGenerating(false);
    }
  };

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      await projectService.updateProjectStatus(id, status);
      setProjects(projects.map(p => p.id === id ? { ...p, status } : p));
    } catch (error) {
      console.error('Failed to update status', error);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await projectService.deleteProject(id);
      setProjects(projects.filter(p => p.id !== id));
    } catch (error) {
      console.error('Failed to delete project', error);
    }
  };

  const filteredProjects = projects.filter(p => filter === 'All' || p.difficulty === filter);

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">AI Project Recommendations</h1>
          <p className="text-muted-foreground mt-2">Personalized projects to help you master your target role.</p>
        </div>
        <Button onClick={handleGenerate} disabled={generating} className="bg-indigo-600 hover:bg-indigo-700 text-white">
          {generating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
          {generating ? 'Generating...' : 'Generate New Projects'}
        </Button>
      </div>

      <div className="flex gap-2 border-b pb-4">
        {['All', 'Beginner', 'Intermediate', 'Advanced'].map(f => (
          <Button 
            key={f} 
            variant={filter === f ? 'default' : 'outline'} 
            onClick={() => setFilter(f)}
            className={filter === f ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' : ''}
          >
            {f}
          </Button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="text-center py-20 border-2 border-dashed rounded-xl bg-muted/10">
          <p className="text-muted-foreground mb-4">You don't have any {filter !== 'All' ? filter : ''} projects yet.</p>
          {filter === 'All' && (
            <Button onClick={handleGenerate} disabled={generating} variant="outline">
              {generating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Plus className="w-4 h-4 mr-2" />}
              {generating ? 'Generating...' : 'Generate Your First Projects'}
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map(project => (
            <ProjectCard 
              key={project.id} 
              project={project} 
              onUpdateStatus={handleUpdateStatus} 
              onDelete={handleDelete} 
            />
          ))}
        </div>
      )}
    </div>
  );
}

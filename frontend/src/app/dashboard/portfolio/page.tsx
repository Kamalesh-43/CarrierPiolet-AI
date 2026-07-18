'use client';

import { useState, useEffect, useRef } from 'react';
import { portfolioService } from '@/services/portfolio.service';
import { Loader2, MonitorSmartphone, Wand2, Download, Save, ExternalLink } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';

export default function PortfolioBuilder() {
  const { user } = useAuthStore();
  const [portfolio, setPortfolio] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [activeTheme, setActiveTheme] = useState('Modern');
  const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchPortfolio();
  }, []);

  const fetchPortfolio = async () => {
    try {
      const data = await portfolioService.getPortfolio();
      if (data.success && data.data) {
        setPortfolio(data.data);
        if (data.data.themeId) setActiveTheme(data.data.themeId);
      }
    } catch (error) {
      console.error('Failed to fetch portfolio', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const data = await portfolioService.generatePortfolio(activeTheme);
      setPortfolio(data.data);
    } catch (error) {
      console.error('Failed to generate portfolio', error);
      alert('Failed to generate portfolio. Please ensure you have uploaded a resume first.');
    } finally {
      setGenerating(false);
    }
  };

  const handlePublish = async () => {
    try {
      await portfolioService.updatePortfolio({ isPublished: true });
      alert('Portfolio published successfully!');
      fetchPortfolio();
    } catch (error) {
      console.error('Failed to publish', error);
    }
  };

  const themes = ['Minimal', 'Modern', 'Developer', 'Creative'];

  if (loading) {
    return (
      <div className="flex h-[calc(100vh-8rem)] items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!portfolio) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-8rem)] space-y-6 max-w-lg mx-auto text-center">
        <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center">
          <MonitorSmartphone className="w-10 h-10 text-primary" />
        </div>
        <h2 className="text-3xl font-bold tracking-tight">AI Portfolio Builder</h2>
        <p className="text-muted-foreground">
          Generate a stunning, professional portfolio website instantly using your Resume, GitHub, and Platform data.
        </p>
        <button
          onClick={handleGenerate}
          disabled={generating}
          className="flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-lg font-medium hover:bg-primary/90 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {generating ? (
            <><Loader2 className="w-5 h-5 animate-spin" /> Generating AI Portfolio...</>
          ) : (
            <><Wand2 className="w-5 h-5" /> Generate My Portfolio</>
          )}
        </button>
      </div>
    );
  }

  const { content } = portfolio;

  // Simple renderer based on selected theme
  const getThemeClasses = () => {
    switch (activeTheme) {
      case 'Minimal': return 'bg-white text-gray-900 font-sans';
      case 'Developer': return 'bg-gray-900 text-green-400 font-mono';
      case 'Creative': return 'bg-gradient-to-br from-purple-50 to-pink-50 text-gray-800 font-serif';
      case 'Modern': 
      default: return 'bg-slate-50 text-slate-900 font-sans';
    }
  };

  return (
    <div className="space-y-6 pb-20">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-card p-4 rounded-xl shadow-sm border">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Portfolio Builder</h2>
          <p className="text-sm text-muted-foreground">Customize and publish your digital presence</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <select 
            value={activeTheme}
            onChange={(e) => setActiveTheme(e.target.value)}
            className="px-3 py-2 border rounded-md bg-background text-sm"
          >
            {themes.map(t => <option key={t} value={t}>{t} Theme</option>)}
          </select>
          
          <button 
            onClick={handleGenerate}
            className="flex items-center gap-2 px-3 py-2 bg-secondary text-secondary-foreground rounded-md text-sm hover:bg-secondary/80"
          >
            <Wand2 className="w-4 h-4" /> Regenerate
          </button>
          
          <button 
            onClick={handlePublish}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90"
          >
            <Save className="w-4 h-4" /> {portfolio.isPublished ? 'Update Live' : 'Publish'}
          </button>
        </div>
      </div>

      {portfolio.isPublished && (
        <div className="bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-400 p-4 rounded-lg flex items-center justify-between border border-green-200 dark:border-green-800">
          <span className="font-medium text-sm">Your portfolio is live!</span>
          <button className="flex items-center gap-1 text-sm font-medium hover:underline">
            View Live Site <ExternalLink className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Live Preview Wrapper */}
      <div className="border rounded-xl shadow-2xl overflow-hidden bg-background max-w-5xl mx-auto">
        <div className="bg-muted px-4 py-3 flex items-center gap-2 border-b">
          <div className="w-3 h-3 rounded-full bg-red-400"></div>
          <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
          <div className="w-3 h-3 rounded-full bg-green-400"></div>
          <div className="ml-4 text-xs font-mono text-muted-foreground">preview.careerpilot.ai/{user?.name?.toLowerCase().replace(/\s/g, '')}</div>
        </div>
        
        {/* Actual Rendered Portfolio Content */}
        <div ref={printRef} className={`w-full min-h-[800px] ${getThemeClasses()} transition-colors duration-500`}>
          {/* Hero Section */}
          <section className="px-8 py-20 md:py-32 max-w-4xl mx-auto text-center">
            <span className="uppercase tracking-widest text-sm font-bold opacity-70 mb-4 block">
              {content.hero?.tagline}
            </span>
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6">
              {content.hero?.headline}
            </h1>
            <p className="text-lg md:text-xl opacity-80 max-w-2xl mx-auto leading-relaxed">
              {content.hero?.summary}
            </p>
          </section>

          {/* About Section */}
          <section className="px-8 py-16 max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold mb-6 border-b pb-2 inline-block">About Me</h2>
            <p className="text-lg leading-relaxed opacity-90 mb-8">{content.about?.bio}</p>
            <div className="flex flex-wrap gap-2">
              {content.about?.keyStrengths?.map((strength: string, i: number) => (
                <span key={i} className="px-3 py-1 rounded-full text-sm font-medium bg-black/5 dark:bg-white/10 border border-black/10 dark:border-white/20">
                  {strength}
                </span>
              ))}
            </div>
          </section>

          {/* Skills Section */}
          <section className="px-8 py-16 max-w-4xl mx-auto bg-black/5 dark:bg-white/5 rounded-3xl my-8">
            <h2 className="text-2xl font-bold mb-8 text-center">Technical Arsenal</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {content.skills?.map((skillGroup: any, i: number) => (
                <div key={i}>
                  <h3 className="font-semibold text-lg mb-4 opacity-80">{skillGroup.category}</h3>
                  <ul className="space-y-2">
                    {skillGroup.items?.map((item: string, j: number) => (
                      <li key={j} className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-current opacity-50"></div>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {/* Projects Section */}
          <section className="px-8 py-16 max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold mb-10 text-center">Featured Projects</h2>
            <div className="space-y-12">
              {content.projects?.map((project: any, i: number) => (
                <div key={i} className="group relative overflow-hidden rounded-2xl border p-8 hover:shadow-xl transition-all bg-white/50 dark:bg-black/20 backdrop-blur-sm">
                  <h3 className="text-2xl font-bold mb-3">{project.name}</h3>
                  <p className="text-lg opacity-80 mb-6 leading-relaxed">{project.description}</p>
                  <div className="flex flex-wrap gap-2 mb-6">
                    {project.technologies?.map((tech: string, j: number) => (
                      <span key={j} className="px-2 py-1 text-xs font-semibold rounded bg-current text-white dark:text-black mix-blend-difference">
                        {tech}
                      </span>
                    ))}
                  </div>
                  {project.github && (
                    <a href={project.github} target="_blank" rel="noreferrer" className="inline-flex items-center font-medium hover:opacity-70 transition-opacity">
                      View on GitHub &rarr;
                    </a>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Footer */}
          <footer className="text-center py-12 opacity-60 text-sm">
            <p>&copy; {new Date().getFullYear()} {user?.name}. Built with CareerPilot AI.</p>
          </footer>
        </div>
      </div>
    </div>
  );
}

'use client';

import { useState, useEffect, useRef } from 'react';
import { resumeBuilderService } from '@/services/resumeBuilder.service';
import { Loader2, Newspaper, Wand2, Download, Save, Edit3, Briefcase, GraduationCap, Code } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';

export default function ResumeBuilder() {
  const { user } = useAuthStore();
  const [resume, setResume] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [activeTemplate, setActiveTemplate] = useState('Professional');
  const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchResume();
  }, []);

  const fetchResume = async () => {
    try {
      const data = await resumeBuilderService.getResume();
      if (data.success && data.data) {
        setResume(data.data);
        if (data.data.templateId) setActiveTemplate(data.data.templateId);
      }
    } catch (error) {
      console.error('Failed to fetch builder resume', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const data = await resumeBuilderService.generateResume(activeTemplate);
      setResume(data.data);
    } catch (error) {
      console.error('Failed to generate resume', error);
      alert('Failed to generate resume. Please ensure you have uploaded an initial resume.');
    } finally {
      setGenerating(false);
    }
  };

  const handleSave = async () => {
    try {
      await resumeBuilderService.updateResume({ templateId: activeTemplate, content: resume.content });
      alert('Resume saved successfully!');
    } catch (error) {
      console.error('Failed to save', error);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const templates = ['Professional', 'Modern', 'Creative'];

  if (loading) {
    return (
      <div className="flex h-[calc(100vh-8rem)] items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!resume) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-8rem)] space-y-6 max-w-lg mx-auto text-center">
        <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center">
          <Newspaper className="w-10 h-10 text-primary" />
        </div>
        <h2 className="text-3xl font-bold tracking-tight">AI Resume Builder</h2>
        <p className="text-muted-foreground">
          Generate an ATS-optimized, professional resume using AI. We'll automatically rewrite your experience with strong action verbs.
        </p>
        <button
          onClick={handleGenerate}
          disabled={generating}
          className="flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-lg font-medium hover:bg-primary/90 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {generating ? (
            <><Loader2 className="w-5 h-5 animate-spin" /> Generating ATS Resume...</>
          ) : (
            <><Wand2 className="w-5 h-5" /> Generate My Resume</>
          )}
        </button>
      </div>
    );
  }

  const { content } = resume;

  return (
    <div className="space-y-6 pb-20">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-card p-4 rounded-xl shadow-sm border print:hidden">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Resume Builder</h2>
          <p className="text-sm text-muted-foreground">ATS-Optimized & AI-Enhanced</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <select 
            value={activeTemplate}
            onChange={(e) => setActiveTemplate(e.target.value)}
            className="px-3 py-2 border rounded-md bg-background text-sm"
          >
            {templates.map(t => <option key={t} value={t}>{t} Template</option>)}
          </select>
          
          <button 
            onClick={handleGenerate}
            className="flex items-center gap-2 px-3 py-2 bg-secondary text-secondary-foreground rounded-md text-sm hover:bg-secondary/80"
          >
            <Wand2 className="w-4 h-4" /> AI Rewrite
          </button>
          
          <button 
            onClick={handleSave}
            className="flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary rounded-md text-sm font-medium hover:bg-primary/20"
          >
            <Save className="w-4 h-4" /> Save
          </button>

          <button 
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90"
          >
            <Download className="w-4 h-4" /> Export PDF
          </button>
        </div>
      </div>

      {/* A4 Resume Container */}
      <div className="flex justify-center print:block print:w-full print:m-0 print:p-0">
        <div 
          ref={printRef} 
          className="bg-white text-black shadow-2xl print:shadow-none w-[210mm] min-h-[297mm] p-[20mm] mx-auto box-border font-serif text-[11pt] print:p-0 print:m-0"
        >
          {/* Header */}
          <div className="text-center border-b-[2px] border-black pb-4 mb-6">
            <h1 className="text-3xl font-bold uppercase tracking-wider mb-2">{content.personalInfo?.name}</h1>
            <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm">
              {content.personalInfo?.email && <span>{content.personalInfo.email}</span>}
              {content.personalInfo?.phone && <span>• {content.personalInfo.phone}</span>}
              {content.personalInfo?.location && <span>• {content.personalInfo.location}</span>}
              {content.personalInfo?.linkedin && <span>• {content.personalInfo.linkedin}</span>}
              {content.personalInfo?.github && <span>• {content.personalInfo.github}</span>}
            </div>
          </div>

          {/* Summary */}
          {content.summary && (
            <div className="mb-6">
              <h2 className="text-lg font-bold uppercase tracking-wider mb-2 border-b border-gray-300 pb-1">Professional Summary</h2>
              <p className="text-justify leading-relaxed">{content.summary}</p>
            </div>
          )}

          {/* Skills */}
          {content.skills && (
            <div className="mb-6">
              <h2 className="text-lg font-bold uppercase tracking-wider mb-2 border-b border-gray-300 pb-1">Technical Skills</h2>
              <div className="space-y-1">
                {content.skills.languages?.length > 0 && (
                  <p><span className="font-bold">Languages:</span> {content.skills.languages.join(', ')}</p>
                )}
                {content.skills.frameworks?.length > 0 && (
                  <p><span className="font-bold">Frameworks:</span> {content.skills.frameworks.join(', ')}</p>
                )}
                {content.skills.tools?.length > 0 && (
                  <p><span className="font-bold">Developer Tools:</span> {content.skills.tools.join(', ')}</p>
                )}
              </div>
            </div>
          )}

          {/* Experience */}
          {content.experience?.length > 0 && (
            <div className="mb-6">
              <h2 className="text-lg font-bold uppercase tracking-wider mb-3 border-b border-gray-300 pb-1">Experience</h2>
              <div className="space-y-4">
                {content.experience.map((exp: any, i: number) => (
                  <div key={i}>
                    <div className="flex justify-between items-end mb-1">
                      <h3 className="font-bold text-base">{exp.role}</h3>
                      <span className="text-sm font-medium">{exp.duration}</span>
                    </div>
                    <div className="flex justify-between items-start mb-2 italic text-sm">
                      <span>{exp.company}</span>
                      <span>{exp.location}</span>
                    </div>
                    <ul className="list-disc list-outside ml-4 space-y-1 text-sm text-justify">
                      {exp.bullets?.map((bullet: string, j: number) => (
                        <li key={j} className="pl-1">{bullet}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Projects */}
          {content.projects?.length > 0 && (
            <div className="mb-6">
              <h2 className="text-lg font-bold uppercase tracking-wider mb-3 border-b border-gray-300 pb-1">Projects</h2>
              <div className="space-y-4">
                {content.projects.map((proj: any, i: number) => (
                  <div key={i}>
                    <div className="flex justify-between items-baseline mb-1">
                      <h3 className="font-bold text-base">
                        {proj.name} {proj.link && <span className="font-normal text-sm italic">| {proj.link}</span>}
                      </h3>
                      <span className="text-sm italic">{proj.technologies?.join(', ')}</span>
                    </div>
                    <p className="text-sm text-justify mt-1 leading-relaxed">{proj.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Education */}
          {content.education?.length > 0 && (
            <div className="mb-6">
              <h2 className="text-lg font-bold uppercase tracking-wider mb-3 border-b border-gray-300 pb-1">Education</h2>
              <div className="space-y-3">
                {content.education.map((edu: any, i: number) => (
                  <div key={i} className="flex justify-between items-start">
                    <div>
                      <h3 className="font-bold text-base">{edu.institution}</h3>
                      <p className="text-sm italic">{edu.degree}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-sm block">{edu.duration}</span>
                      {edu.gpa && <span className="text-sm font-medium">GPA: {edu.gpa}</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          body * {
            visibility: hidden;
          }
          #root, #__next, .flex { 
            display: block !important;
          }
          .print\\:hidden {
            display: none !important;
          }
          .print\\:block {
            display: block !important;
            visibility: visible;
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          .print\\:block * {
            visibility: visible;
          }
        }
      `}} />
    </div>
  );
}

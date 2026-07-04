/**
 * Weights for Job Readiness Calculation
 */
const WEIGHTS = {
  resume: 0.20,
  github: 0.15,
  skillGap: 0.20,
  roadmap: 0.15,
  project: 0.10,
  interview: 0.15,
  certification: 0.05,
};

export interface ReadinessMetrics {
  resumeScore: number;
  githubScore: number;
  skillGapScore: number;
  roadmapScore: number;
  projectScore: number;
  interviewScore: number;
  certificationScore: number;
}

/**
 * Calculates the overall Job Readiness Score and Level based on various metrics.
 * @param metrics Scores out of 100 for each module
 * @returns Overall score and readiness level
 */
export const calculateReadinessScore = (metrics: ReadinessMetrics) => {
  const overallScore = Math.round(
    metrics.resumeScore * WEIGHTS.resume +
    metrics.githubScore * WEIGHTS.github +
    metrics.skillGapScore * WEIGHTS.skillGap +
    metrics.roadmapScore * WEIGHTS.roadmap +
    metrics.projectScore * WEIGHTS.project +
    metrics.interviewScore * WEIGHTS.interview +
    metrics.certificationScore * WEIGHTS.certification
  );

  let readinessLevel = 'Beginner';
  if (overallScore >= 90) {
    readinessLevel = 'Industry Ready';
  } else if (overallScore >= 75) {
    readinessLevel = 'Job Ready';
  } else if (overallScore >= 60) {
    readinessLevel = 'Internship Ready';
  } else if (overallScore >= 40) {
    readinessLevel = 'Developing';
  }

  return {
    overallScore,
    readinessLevel,
  };
};

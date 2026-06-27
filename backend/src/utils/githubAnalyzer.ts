export interface GithubAnalysisResult {
  githubUsername: string;
  profileUrl: string;
  avatar: string;
  followers: number;
  following: number;
  publicRepos: number;
  languages: { name: string; value: number }[];
  stars: number;
  forks: number;
  githubScore: number;
  feedback: string[];
}

export const analyzeGithubProfile = async (username: string): Promise<GithubAnalysisResult> => {
  const headers = {
    'Accept': 'application/vnd.github.v3+json',
    'User-Agent': 'CareerPilot-AI'
  };

  try {
    // 1. Fetch User Profile
    const userRes = await fetch(`https://api.github.com/users/${username}`, { headers });
    if (!userRes.ok) {
      throw new Error(userRes.status === 404 ? 'GitHub user not found' : 'Failed to fetch GitHub profile');
    }
    const userData = await userRes.json();

    // 2. Fetch User Repositories
    const reposRes = await fetch(`https://api.github.com/users/${username}/repos?per_page=100&sort=updated`, { headers });
    let reposData = [];
    if (reposRes.ok) {
      reposData = await reposRes.json();
    }

    // 3. Process Repository Data
    let totalStars = 0;
    let totalForks = 0;
    const languageCounts: Record<string, number> = {};
    let hasReadmes = 0;
    let hasDeployments = 0;

    reposData.forEach((repo: any) => {
      totalStars += repo.stargazers_count || 0;
      totalForks += repo.forks_count || 0;
      
      if (repo.language) {
        languageCounts[repo.language] = (languageCounts[repo.language] || 0) + 1;
      }

      // Simple heuristic: if repo has a homepage URL, consider it deployed
      if (repo.homepage) {
        hasDeployments++;
      }
      
      // We assume it might have a README if it's not a bare repo. 
      // Checking for actual READMEs for 100 repos is too API intensive (rate limits).
      // We'll give a probabilistic score or assume primary repos have them.
      if (repo.size > 0 && !repo.fork) {
        hasReadmes++;
      }
    });

    const languageArray = Object.entries(languageCounts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);

    // 4. Calculate Score (0-100)
    // Projects = 30%, README = 10%, Deployment = 15%, Languages = 15%, Repo Quality = 15%, Activity = 15%
    let score = 0;
    
    // Projects (30%) - max out at 10 public non-fork repos
    const originalRepos = reposData.filter((r: any) => !r.fork).length;
    score += Math.min(originalRepos * 3, 30);

    // Deployment (15%) - max out at 3 deployments
    score += Math.min(hasDeployments * 5, 15);

    // Languages (15%) - max out at 5 diverse languages
    score += Math.min(languageArray.length * 3, 15);

    // Repo Quality (15%) - based on stars and forks
    score += Math.min((totalStars * 2) + totalForks, 15);

    // READMEs (10%) - assuming original repos have readmes
    const readmeRatio = originalRepos > 0 ? hasReadmes / originalRepos : 0;
    score += Math.min(Math.round(readmeRatio * 10), 10);

    // Activity (15%) - based on followers and recent updates
    score += Math.min((userData.followers * 1) + 5, 15); // baseline + followers

    // Ensure score is within 0-100
    score = Math.max(0, Math.min(Math.round(score), 100));

    // 5. Generate Feedback
    const feedback: string[] = [];
    if (originalRepos < 3) feedback.push('Consider building and pinning more original projects to showcase your skills.');
    if (hasDeployments === 0) feedback.push('Add deployment links (homepage) to your repositories so recruiters can easily view your work.');
    if (languageArray.length < 2) feedback.push('Consider diversifying your skill set by using different programming languages in your projects.');
    if (userData.followers < 5) feedback.push('Engage with the open source community to increase your visibility and followers.');
    if (totalStars === 0) feedback.push('Try contributing to open source projects or writing quality documentation to earn stars.');

    if (feedback.length === 0) {
      feedback.push('Excellent profile! Keep up the good work and continue building high-quality projects.');
    }

    return {
      githubUsername: userData.login,
      profileUrl: userData.html_url,
      avatar: userData.avatar_url,
      followers: userData.followers,
      following: userData.following,
      publicRepos: userData.public_repos,
      languages: languageArray.slice(0, 5), // top 5
      stars: totalStars,
      forks: totalForks,
      githubScore: score,
      feedback,
    };
  } catch (error: any) {
    throw new Error(`GitHub Analysis failed: ${error.message}`);
  }
};

// Helper to optionally augment AI recommendations with static resources if needed

export interface Resource {
  title: string;
  type: string;
  link: string;
}

export const enrichResources = (resources: Resource[]): Resource[] => {
  // Can be extended to fetch from an external API or append static curated lists
  return resources.map(resource => {
    if (!resource.link || resource.link.toLowerCase().includes('search')) {
      // Create a YouTube search link if missing
      resource.link = `https://www.youtube.com/results?search_query=${encodeURIComponent(resource.title)}`;
    }
    return resource;
  });
};

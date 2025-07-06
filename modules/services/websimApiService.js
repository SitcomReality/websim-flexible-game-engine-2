export default class WebsimApiService {
    constructor() {
        this.baseUrl = '/api/v1';
    }

    /**
     * Fetches trending projects from the Websim API.
     * @param {number} limit - The number of projects to fetch.
     * @returns {Promise<Array<object>>} A promise that resolves to a normalized list of projects.
     */
    async getTrendingProjects(limit = 40) {
        try {
            const response = await fetch(`${this.baseUrl}/feed/trending?limit=${limit}`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            
            if (!data.feed || !data.feed.data) {
                console.warn('Trending feed data is missing or in an unexpected format.', data);
                return [];
            }

            return this.normalizeFeedData(data.feed.data);

        } catch (error) {
            console.error("Failed to fetch or process trending projects:", error);
            return []; // Return an empty array on failure
        }
    }

    /**
     * Normalizes the raw feed data into a cleaner format.
     * @param {Array<object>} feedItems - The raw feed items from the API.
     * @returns {Array<object>} The normalized project data.
     */
    normalizeFeedData(feedItems) {
        return feedItems
            .filter(item => item.project && item.site && item.project.stats) // Ensure required objects exist
            .map(item => ({
                projectId: item.project.id,
                title: item.project.title,
                likes: item.project.stats.likes || 0,
                commentsCount: item.project.stats.comments || 0,
                siteId: item.site.id,
                thumbnailUrl: `https://images.websim.com/v1/site/${item.site.id}/600`
            }));
    }
}
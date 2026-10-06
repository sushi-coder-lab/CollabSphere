import api from './api.js';

export const analyticsService = {
  async getAnalytics(projectId) {
    const data = await api.get(`/projects/${projectId}/analytics`);
    return data.data;
  }
};

export default analyticsService;

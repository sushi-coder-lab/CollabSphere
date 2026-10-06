import api from './api.js';

export const projectService = {
  async createProject({ name, description, visibility }) {
    const data = await api.post('/projects', { name, description, visibility });
    return data.data.project;
  },

  async getProjects() {
    const data = await api.get('/projects');
    return data.data.projects;
  },

  async getProjectById(id) {
    const data = await api.get(`/projects/${id}`);
    return data.data;
  },

  async updateProject(id, updates) {
    const data = await api.put(`/projects/${id}`, updates);
    return data.data.project;
  },

  async deleteProject(id) {
    await api.delete(`/projects/${id}`);
    return true;
  },

  async addMember(projectId, email) {
    const data = await api.post(`/projects/${projectId}/members`, { email });
    return data.data.project;
  },

  async removeMember(projectId, userId) {
    const data = await api.delete(`/projects/${projectId}/members/${userId}`);
    return data.data.project;
  },

  async getDashboardActivity() {
    const data = await api.get('/projects/dashboard/activity');
    return data.data;
  }
};

export default projectService;

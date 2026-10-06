import api from './api.js';

export const geminiService = {
  async explain(content, projectId = null) {
    const data = await api.post('/gemini/explain', { content, projectId });
    return data.data.result;
  },

  async generateDocs(code, projectId = null) {
    const data = await api.post('/gemini/docs', { code, projectId });
    return data.data.result;
  },

  async generateReadme(projectInfo, projectId = null) {
    const data = await api.post('/gemini/readme', { ...projectInfo, projectId });
    return data.data.result;
  }
};

export default geminiService;

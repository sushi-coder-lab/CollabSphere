import api from './api.js';

export const notesService = {
  async getNotes(projectId) {
    const data = await api.get(`/projects/${projectId}/notes`);
    return data.data.notes;
  },

  async createNote(projectId, { title, content }) {
    const data = await api.post(`/projects/${projectId}/notes`, { title, content });
    return data.data.note;
  },

  async getNoteById(noteId) {
    const data = await api.get(`/notes/${noteId}`);
    return data.data.note;
  },

  async updateNote(noteId, { title, content }) {
    const data = await api.put(`/notes/${noteId}`, { title, content });
    return data.data.note;
  },

  async deleteNote(noteId) {
    await api.delete(`/notes/${noteId}`);
    return true;
  }
};

export default notesService;

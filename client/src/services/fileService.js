import api, { getAuthToken } from './api.js';

export const fileService = {
  async uploadFile(projectId, file, onProgress) {
    const formData = new FormData();
    formData.append('file', file);

    const token = getAuthToken();
    const res = await fetch(`/api/files/${projectId}/upload`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
      credentials: 'include'
    });

    const contentType = res.headers.get('content-type') || '';
    const data = contentType.includes('application/json') ? await res.json() : await res.text();

    if (!res.ok) {
      const message = typeof data === 'string' ? data : data?.message || 'Upload failed';
      throw new Error(message);
    }

    if (typeof data === 'string') {
      throw new Error('Upload completed but server returned an unexpected response.');
    }

    return data.data.file;
  },

  async getFiles(projectId) {
    const data = await api.get(`/files/${projectId}/files`);
    return data.data.files;
  },

  async getFileById(projectId, fileId) {
    const data = await api.get(`/files/${projectId}/files/${fileId}`);
    return data.data.file;
  },

  async deleteFile(projectId, fileId) {
    const endpoint = projectId
      ? `/files/${projectId}/files/${fileId}`
      : `/files/${fileId}`;

    await api.delete(endpoint);
    return true;
  },

  async downloadFile(projectId, fileId) {
    return `/api/files/${projectId}/files/${fileId}/download`;
  },

  getDownloadUrl(projectId, fileId) {
    return `/api/files/${projectId}/files/${fileId}/download`;
  }
};

export default fileService;


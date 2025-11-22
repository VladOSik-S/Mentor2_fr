// API Configuration
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080/api';

let authToken = '';
let currentUser = null;

export const getAuthToken = () => authToken;

export const setAuthToken = (token) => {
  authToken = token;
};

export const setCurrentUser = (user) => {
  currentUser = user;
};

export const getCurrentUser = () => currentUser;

// Универсальная функция для запросов с авторизацией
export const fetchWithAuth = async (url, options = {}) => {
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${getAuthToken()}`,
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error || `API Error: ${response.statusText}`);
  }

  return response.json();
};

// API Service
export const api = {
  hh: {
  getSettings: async () => {
    return await fetchAPI('/hh/settings');
  },
  
  updateSettings: async (settings) => {
    return await fetchAPI('/hh/settings', {
      method: 'POST',
      body: JSON.stringify(settings),
    });
  },
  
  getCoverLetters: async () => {
    return await fetchAPI('/hh/cover-letters');
  },
  
  createCoverLetter: async (data) => {
    return await fetchAPI('/hh/cover-letters', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
  
  updateCoverLetter: async (id, data) => {
    return await fetchAPI(`/hh/cover-letters/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },
  
  deleteCoverLetter: async (id) => {
    return await fetchAPI(`/hh/cover-letters/${id}`, {
      method: 'DELETE',
    });
  },
  
  getApplications: async (status) => {
    const params = status ? `?status=${status}` : '';
    return await fetchAPI(`/hh/applications${params}`);
  },
  
  getStats: async () => {
    return await fetchAPI('/hh/stats');
  },
},
   calendar: {
    // Получить события календаря
    getEvents: (params = {}) => {
      const query = new URLSearchParams();
      if (params.start) query.append('start', params.start);
      if (params.end) query.append('end', params.end);
      if (params.type) query.append('type', params.type);
      const queryString = query.toString();
      return fetchWithAuth(`${API_BASE_URL}/calendar/events${queryString ? `?${queryString}` : ''}`);
    },
    
    // Создать личное событие
    createPersonalEvent: (data) => fetchWithAuth(`${API_BASE_URL}/calendar/events/create`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    
    // Обновить личное событие
    updatePersonalEvent: (id, data) => fetchWithAuth(`${API_BASE_URL}/calendar/events/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
    
    // Удалить личное событие
    deletePersonalEvent: (id) => fetchWithAuth(`${API_BASE_URL}/calendar/events/${id}`, {
      method: 'DELETE',
    }),
    
    // Скрыть глобальное событие
    hideEvent: (id) => fetchWithAuth(`${API_BASE_URL}/calendar/events/${id}/hide`, {
      method: 'POST',
    }),
  },

  questions: {
  getAll: (filter = 'all', tags = []) => {
    const params = new URLSearchParams({ filter });
    tags.forEach(tag => params.append('tags', tag));
    return fetchWithAuth(`${API_BASE_URL}/questions?${params.toString()}`);
  },
  
  getTags: () => fetchWithAuth(`${API_BASE_URL}/questions/tags`),
  
  answer: (id, quality) => fetchWithAuth(`${API_BASE_URL}/questions/${id}/answer`, {
    method: 'POST',
    body: JSON.stringify({ quality }),
  }),
},
  admin: {
    getUserNoteTags: (userId) => fetchWithAuth(`${API_BASE_URL}/admin/users/${userId}/note-tags`),
    
    assignNoteTag: (userId, tag) => fetchWithAuth(`${API_BASE_URL}/admin/users/${userId}/note-tags`, {
      method: 'POST',
      body: JSON.stringify({ tag }),
    }),
    
    unassignNoteTag: (userId, tag) => fetchWithAuth(`${API_BASE_URL}/admin/users/${userId}/note-tags/${encodeURIComponent(tag)}`, {
      method: 'DELETE',
    }),

    getUserQuestionTags: (userId) => fetchWithAuth(`${API_BASE_URL}/admin/users/${userId}/question-tags`),
    
    assignQuestionTag: (userId, tag) => fetchWithAuth(`${API_BASE_URL}/admin/users/${userId}/question-tags`, {
      method: 'POST',
      body: JSON.stringify({ tag }),
    }),
    
    unassignQuestionTag: (userId, tag) => fetchWithAuth(`${API_BASE_URL}/admin/users/${userId}/question-tags/${encodeURIComponent(tag)}`, {
      method: 'DELETE',
    }),

      getQuestions: () => fetchWithAuth(`${API_BASE_URL}/admin/questions`),
  
  createQuestion: (data) => fetchWithAuth(`${API_BASE_URL}/admin/questions`, {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  
  updateQuestion: (id, data) => fetchWithAuth(`${API_BASE_URL}/admin/questions/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  
  deleteQuestion: (id) => fetchWithAuth(`${API_BASE_URL}/admin/questions/${id}`, {
    method: 'DELETE',
  }),

    getUsers: () => fetchWithAuth(`${API_BASE_URL}/admin/users`),
    getUserDetails: (id) => fetchWithAuth(`${API_BASE_URL}/admin/users/${id}`),
    
    getSprints: () => fetchWithAuth(`${API_BASE_URL}/admin/sprints`),
    createSprint: (data) => fetchWithAuth(`${API_BASE_URL}/admin/sprints`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    updateSprint: (id, data) => fetchWithAuth(`${API_BASE_URL}/admin/sprints/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
    deleteSprint: (id) => fetchWithAuth(`${API_BASE_URL}/admin/sprints/${id}`, {
      method: 'DELETE',
    }),
    
    getTasks: (sprintId) => fetchWithAuth(
      `${API_BASE_URL}/admin/tasks${sprintId ? `?sprint_id=${sprintId}` : ''}`
    ),
    createTask: (data) => fetchWithAuth(`${API_BASE_URL}/admin/tasks`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    updateTask: (id, data) => fetchWithAuth(`${API_BASE_URL}/admin/tasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
    deleteTask: (id) => fetchWithAuth(`${API_BASE_URL}/admin/tasks/${id}`, {
      method: 'DELETE',
    }),

    getNotes: () => fetchWithAuth(`${API_BASE_URL}/admin/notes`),
    createNote: (data) => fetchWithAuth(`${API_BASE_URL}/admin/notes`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    updateNote: (id, data) => fetchWithAuth(`${API_BASE_URL}/admin/notes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
    deleteNote: (id) => fetchWithAuth(`${API_BASE_URL}/admin/notes/${id}`, {
      method: 'DELETE',
    }),
    
    assignSprint: (userId, sprintId, status) => fetchWithAuth(
      `${API_BASE_URL}/admin/assign-sprint`, {
      method: 'POST',
      body: JSON.stringify({ user_id: userId, sprint_id: sprintId, status }),
    }),
    unassignSprint: (userId, sprintId) => fetchWithAuth(
      `${API_BASE_URL}/admin/unassign-sprint`, {
      method: 'POST',
      body: JSON.stringify({ user_id: userId, sprint_id: sprintId }),
    }),
    
    getSolutions: (status) => fetchWithAuth(
      `${API_BASE_URL}/admin/solutions${status ? `?status=${status}` : ''}`
    ),
    reviewSolution: (id, status, comment) => fetchWithAuth(
      `${API_BASE_URL}/admin/solutions/${id}/review`, {
      method: 'POST',
      body: JSON.stringify({ status, comment }),
    }),
  },
  getMe: () => fetchWithAuth(`${API_BASE_URL}/users/me`),
  getStats: () => fetchWithAuth(`${API_BASE_URL}/users/me/stats`),
  getSettings: () => fetchWithAuth(`${API_BASE_URL}/users/me/settings`),
  updateSettings: (data) => fetchWithAuth(`${API_BASE_URL}/users/me/settings`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  }),
  getSprints: (status = 'all') => 
    fetchWithAuth(`${API_BASE_URL}/sprints${status !== 'all' ? `?status=${status}` : ''}`),
  getSprint: (id) => fetchWithAuth(`${API_BASE_URL}/sprints/${id}`),
  getSprintTasks: (sprintId) => fetchWithAuth(`${API_BASE_URL}/sprints/${sprintId}/tasks`),
  getTask: (id) => fetchWithAuth(`${API_BASE_URL}/tasks/${id}`), 
  getTaskSolutions: (taskId) => fetchWithAuth(`${API_BASE_URL}/tasks/${taskId}/solutions`),
  submitTaskSolution: (taskId, content) => fetchWithAuth(`${API_BASE_URL}/tasks/${taskId}/solutions`, {
    method: 'POST',
    body: JSON.stringify({ content }),
  }),
  completeTask: (id) => fetchWithAuth(`${API_BASE_URL}/tasks/${id}/complete`, { method: 'POST' }),
  uncompleteTask: (id) => fetchWithAuth(`${API_BASE_URL}/tasks/${id}/uncomplete`, { method: 'POST' }),
  getNotes: (params = {}) => {
    const query = new URLSearchParams();
    if (params.search) query.append('search', params.search);
    if (params.view && params.view !== 'all') query.append('view', params.view);
    if (params.tags?.length) params.tags.forEach(tag => query.append('tags', tag));
    const queryString = query.toString();
    return fetchWithAuth(`${API_BASE_URL}/notes${queryString ? `?${queryString}` : ''}`);
  },
  getTags: () => fetchWithAuth(`${API_BASE_URL}/notes/tags`),
  getNote: (id) => fetchWithAuth(`${API_BASE_URL}/notes/${id}`),
  favoriteNote: (id) => fetchWithAuth(`${API_BASE_URL}/notes/${id}/favorite`, { method: 'POST' }),
  unfavoriteNote: (id) => fetchWithAuth(`${API_BASE_URL}/notes/${id}/unfavorite`, { method: 'POST' }),
  markNoteRead: (id) => fetchWithAuth(`${API_BASE_URL}/notes/${id}/read`, { method: 'POST' }),
  getAchievements: () => fetchWithAuth(`${API_BASE_URL}/achievements`),
};

export const API_BASE_URL_EXPORT = API_BASE_URL;

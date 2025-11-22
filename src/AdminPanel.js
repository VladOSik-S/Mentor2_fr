import React, { useState, useEffect } from 'react';
import { Users, BookOpen, Brain, CheckSquare, Plus, Edit2, Trash2, X, Save, ChevronRight, Search, Calendar, Clock, ArrowUpDown } from 'lucide-react';
import { api } from './api';
import AdminQuestionsView from './AdminQuestionsView';

const AdminPanel = () => {
  const [darkMode] = useState(true);
  const [activeView, setActiveView] = useState('users');
  const [users, setUsers] = useState([]);
  const [sprints, setSprints] = useState([]);
  const [allTasks, setAllTasks] = useState([]);
  const [tasks, setTasks] = useState({});
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedSprint, setSelectedSprint] = useState(null);
  const [showModal, setShowModal] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingItem, setEditingItem] = useState(null);
  const [loading, setLoading] = useState(false);
  const [notes, setNotes] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadNotes = async () => {
  try {
    setLoading(true);
    const data = await api.admin.getNotes();
    setNotes(data.notes || []);
  } catch (error) {
    console.error('Failed to load notes:', error);
  } finally {
    setLoading(false);
  }
};

  const loadData = async () => {
    try {
      setLoading(true);
      const [usersData, sprintsData] = await Promise.all([
        api.admin.getUsers(),
        api.admin.getSprints(),
      ]);
      setUsers(usersData.users || []);
      setSprints(sprintsData.sprints || []);
    } catch (error) {
      console.error('Failed to load data:', error);
      alert('Ошибка загрузки данных');
    } finally {
      setLoading(false);
    }
  };

  const loadSprintTasks = async (sprintId) => {
    if (!tasks[sprintId]) {
      try {
        const tasksData = await api.admin.getTasks(sprintId);
        setTasks(prev => ({ ...prev, [sprintId]: tasksData.tasks || [] }));
      } catch (error) {
        console.error('Failed to load tasks:', error);
      }
    }
  };

  const loadAllTasks = async () => {
    try {
      const tasksData = await api.admin.getTasks();
      setAllTasks(tasksData.tasks || []);
    } catch (error) {
      console.error('Failed to load all tasks:', error);
    }
  };

  const loadUserDetails = async (userId) => {
  try {
    console.log('Loading user details for:', userId); // Для отладки
    const details = await api.admin.getUserDetails(userId);
    console.log('Received details:', details); // Для отладки
    setSelectedUser(details);
  } catch (error) {
    console.error('Failed to load user details:', error);
    alert('Ошибка загрузки данных ученика: ' + error.message);
  }
  };

  const handleCreateSprint = async (data) => {
    try {
      await api.admin.createSprint(data);
      await loadData();
      setShowModal(null);
      setEditingItem(null);
    } catch (error) {
      console.error('Failed to create sprint:', error);
      alert('Ошибка создания спринта');
    }
  };

  const handleUpdateSprint = async (id, data) => {
    try {
      await api.admin.updateSprint(id, data);
      await loadData();
      setShowModal(null);
      setEditingItem(null);
    } catch (error) {
      console.error('Failed to update sprint:', error);
      alert('Ошибка обновления спринта');
    }
  };

  const handleDeleteSprint = async (id) => {
    if (!window.confirm('Удалить этот спринт?')) return;
    try {
      await api.admin.deleteSprint(id);
      await loadData();
    } catch (error) {
      console.error('Failed to delete sprint:', error);
      alert('Ошибка удаления спринта');
    }
  };

  const handleCreateTask = async (data) => {
    try {
      await api.admin.createTask(data);
      setTasks(prev => ({ ...prev, [data.sprint_id]: null })); // Force reload
      await loadSprintTasks(data.sprint_id);
      setShowModal(null);
      setEditingItem(null);
    } catch (error) {
      console.error('Failed to create task:', error);
      alert('Ошибка создания задачи');
    }
  };

  const handleUpdateTask = async (id, data) => {
    try {
      await api.admin.updateTask(id, data);
      setTasks(prev => ({ ...prev, [data.sprint_id]: null })); // Force reload
      await loadSprintTasks(data.sprint_id);
      if (activeView === 'tasks') await loadAllTasks();
      setShowModal(null);
      setEditingItem(null);
    } catch (error) {
      console.error('Failed to update task:', error);
      alert('Ошибка обновления задачи');
    }
  };

  const handleDeleteTask = async (taskId, sprintId) => {
    if (!window.confirm('Удалить эту задачу?')) return;
    try {
      await api.admin.deleteTask(taskId);
      setTasks(prev => ({ ...prev, [sprintId]: null })); // Force reload
      await loadSprintTasks(sprintId);
      if (activeView === 'tasks') await loadAllTasks();
    } catch (error) {
      console.error('Failed to delete task:', error);
      alert('Ошибка удаления задачи');
    }
  };

  const handleAssignSprint = async (userId, sprintId) => {
    try {
      await api.admin.assignSprint(userId, sprintId, 'active');
      await loadUserDetails(userId);
    } catch (error) {
      console.error('Failed to assign sprint:', error);
      alert('Ошибка назначения спринта');
    }
  };

  const handleUnassignSprint = async (userId, sprintId) => {
    if (!window.confirm('Отозвать этот спринт у ученика?')) return;
    try {
      await api.admin.unassignSprint(userId, sprintId);
      await loadUserDetails(userId);
    } catch (error) {
      console.error('Failed to unassign sprint:', error);
      alert('Ошибка отзыва спринта');
    }
  };

  const handleCreateNote = async (data) => {
  try {
    await api.admin.createNote(data);
    await loadNotes();
    setShowModal(null);
    setEditingItem(null);
  } catch (error) {
    console.error('Failed to create note:', error);
    alert('Ошибка создания заметки: ' + error.message);
  }
};

const handleUpdateNote = async (id, data) => {
  try {
    await api.admin.updateNote(id, data);
    await loadNotes();
    setShowModal(null);
    setEditingItem(null);
  } catch (error) {
    console.error('Failed to update note:', error);
    alert('Ошибка обновления заметки: ' + error.message);
  }
};

const handleDeleteNote = async (id) => {
  if (!window.confirm('Удалить эту заметку?')) return;
  try {
    await api.admin.deleteNote(id);
    await loadNotes();
  } catch (error) {
    console.error('Failed to delete note:', error);
    alert('Ошибка удаления заметки: ' + error.message);
  }
};

  // Стили
  const bgColor = darkMode ? 'bg-gray-900' : 'bg-gray-50';
  const cardBg = darkMode ? 'bg-gray-800' : 'bg-white';
  const sidebarBg = darkMode ? 'bg-gray-800' : 'bg-white';
  const textColor = darkMode ? 'text-white' : 'text-gray-900';
  const textSecondary = darkMode ? 'text-gray-400' : 'text-gray-600';
  const borderColor = darkMode ? 'border-gray-700' : 'border-gray-200';
  const hoverBg = darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-50';

  // Sidebar Navigation
  const Sidebar = () => (
    <div className={`${sidebarBg} border-r ${borderColor} w-64 h-screen fixed left-0 top-0 p-4`}>
      <h1 className={`text-xl font-bold mb-8 ${textColor}`}>Админ-панель</h1>
      <nav className="space-y-2">
        {[
          { id: 'users', icon: Users, label: 'Ученики' },
          { id: 'sprints', icon: BookOpen, label: 'Спринты' },
          { id: 'tasks', icon: CheckSquare, label: 'Все задачи' },
          { id: 'notes', icon: BookOpen, label: 'Теория' },
          { id: 'questions', icon: Brain, label: 'Вопросы' },
        ].map(item => (
          <button
            key={item.id}
              onClick={() => {
                setActiveView(item.id);
                if (item.id === 'tasks') loadAllTasks();
                if (item.id === 'notes') loadNotes();
              }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${
              activeView === item.id 
                ? 'bg-blue-500 text-white' 
                : `${textSecondary} ${hoverBg}`
            }`}
          >
            <item.icon className="w-5 h-5" />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );

  // Users View
  const UsersView = () => (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className={`text-2xl font-bold ${textColor}`}>Ученики</h2>
        <div className="relative">
          <Search className={`absolute left-3 top-3 w-5 h-5 ${textSecondary}`} />
          <input
            type="text"
            placeholder="Поиск..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`pl-10 pr-4 py-2 rounded-lg border ${borderColor} ${cardBg} ${textColor}`}
          />
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12">Загрузка...</div>
      ) : (
        <div className={`${cardBg} rounded-lg border ${borderColor} overflow-hidden`}>
          <table className="w-full">
            <thead className={`${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
              <tr>
                <th className={`px-6 py-3 text-left text-sm font-semibold ${textColor}`}>Имя</th>
                <th className={`px-6 py-3 text-left text-sm font-semibold ${textColor}`}>Статус</th>
                <th className={`px-6 py-3 text-left text-sm font-semibold ${textColor}`}>Спринтов</th>
                <th className={`px-6 py-3 text-left text-sm font-semibold ${textColor}`}>Задач</th>
                <th className={`px-6 py-3 text-left text-sm font-semibold ${textColor}`}>Действия</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {users.filter(u => u.name.toLowerCase().includes(searchQuery.toLowerCase())).map(user => (
                <tr key={user.id} className={hoverBg}>
                  <td className={`px-6 py-4 ${textColor}`}>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold">
                        {user.name.charAt(0)}
                      </div>
                      {user.name}
                    </div>
                  </td>
                  <td className={`px-6 py-4 ${textSecondary}`}>{user.status}</td>
                  <td className={`px-6 py-4 ${textSecondary}`}>{user.completed_sprints}</td>
                  <td className={`px-6 py-4 ${textSecondary}`}>{user.completed_tasks}</td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => loadUserDetails(user.id)}
                      className="text-blue-500 hover:text-blue-400 flex items-center gap-1"
                    >
                      Подробнее <ChevronRight className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
const UserDetailsModal = () => {
   const [userQuestionTags, setUserQuestionTags] = useState([]);
  const [allQuestionTags, setAllQuestionTags] = useState([]);
  const [userNoteTags, setUserNoteTags] = useState([]);
  const [allNoteTags, setAllNoteTags] = useState([]);
  
  useEffect(() => {
    if (selectedUser) {
      loadUserQuestionTags();
      loadAllQuestionTags();
      loadUserNoteTags();
      loadAllNoteTags();
    }
  }, [selectedUser]);
  
  const loadUserNoteTags = async () => {
    try {
      const data = await api.admin.getUserNoteTags(selectedUser.user.id);
      setUserNoteTags(data.tags || []);
    } catch (error) {
      console.error('Failed to load user note tags:', error);
    }
  };
  
  const loadAllNoteTags = async () => {
    try {
      const data = await api.admin.getNotes();
      const tagsSet = new Set();
      data.notes.forEach(n => {
        n.tags?.forEach(tag => tagsSet.add(tag));
      });
      setAllNoteTags(Array.from(tagsSet).sort());
    } catch (error) {
      console.error('Failed to load all note tags:', error);
    }
  };
  
  const handleAssignNoteTag = async (tag) => {
    try {
      await api.admin.assignNoteTag(selectedUser.user.id, tag);
      await loadUserNoteTags();
    } catch (error) {
      console.error('Failed to assign note tag:', error);
      alert('Ошибка назначения темы');
    }
  };
  
  const handleUnassignNoteTag = async (tag) => {
    if (!window.confirm(`Отозвать тему "${tag}"?`)) return;
    try {
      await api.admin.unassignNoteTag(selectedUser.user.id, tag);
      await loadUserNoteTags();
    } catch (error) {
      console.error('Failed to unassign note tag:', error);
      alert('Ошибка отзыва темы');
    }
  };
  
  const loadUserQuestionTags = async () => {
    try {
      const data = await api.admin.getUserQuestionTags(selectedUser.user.id);
      setUserQuestionTags(data.tags || []);
    } catch (error) {
      console.error('Failed to load user question tags:', error);
    }
  };
  
  const loadAllQuestionTags = async () => {
    try {
      const data = await api.admin.getQuestions();
      // Собираем уникальные теги из всех вопросов
      const tagsSet = new Set();
      data.questions.forEach(q => {
        q.tags?.forEach(tag => tagsSet.add(tag));
      });
      setAllQuestionTags(Array.from(tagsSet).sort());
    } catch (error) {
      console.error('Failed to load all question tags:', error);
    }
  };
  
  const handleAssignQuestionTag = async (tag) => {
    try {
      await api.admin.assignQuestionTag(selectedUser.user.id, tag);
      await loadUserQuestionTags();
    } catch (error) {
      console.error('Failed to assign question tag:', error);
      alert('Ошибка назначения темы');
    }
  };
  
  const handleUnassignQuestionTag = async (tag) => {
    if (!window.confirm(`Отозвать тему "${tag}"?`)) return;
    try {
      await api.admin.unassignQuestionTag(selectedUser.user.id, tag);
      await loadUserQuestionTags();
    } catch (error) {
      console.error('Failed to unassign question tag:', error);
      alert('Ошибка отзыва темы');
    }
  };

  if (!selectedUser) return null;

   return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className={`${cardBg} rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto`}>
        <div className={`sticky top-0 ${cardBg} border-b ${borderColor} p-6 flex justify-between items-center`}>
          <div>
            <h2 className={`text-2xl font-bold ${textColor}`}>{selectedUser.user.name}</h2>
            <p className={textSecondary}>{selectedUser.user.status}</p>
          </div>
          <button onClick={() => setSelectedUser(null)} className={textSecondary}>
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6">
          {/* Темы теории */}
          <div className="mb-6">
            <h3 className={`font-semibold mb-3 ${textColor}`}>📚 Темы теории</h3>
            
            <div className="mb-3">
              <p className={`text-sm mb-2 ${textSecondary}`}>Назначенные темы:</p>
              <div className="flex flex-wrap gap-2 mb-3">
                {userNoteTags.length > 0 ? (
                  userNoteTags.map(item => (
                    <div key={item.tag} className={`flex items-center gap-2 px-3 py-1 rounded-lg ${darkMode ? 'bg-green-500/20' : 'bg-green-100'}`}>
                      <span className={textColor}>{item.tag}</span>
                      <button
                        onClick={() => handleUnassignNoteTag(item.tag)}
                        className="text-red-500 hover:text-red-400"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                ) : (
                  <p className={`text-sm ${textSecondary}`}>Нет назначенных тем теории</p>
                )}
              </div>
            </div>
            
            <div>
              <p className={`text-sm mb-2 ${textSecondary}`}>Назначить тему:</p>
              <div className="flex flex-wrap gap-2">
                {allNoteTags
                  .filter(tag => !userNoteTags.find(item => item.tag === tag))
                  .map(tag => (
                    <button
                      key={tag}
                      onClick={() => handleAssignNoteTag(tag)}
                      className={`px-3 py-1 rounded-lg ${darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'} ${textColor} transition`}
                    >
                      + {tag}
                    </button>
                  ))}
              </div>
            </div>
          </div>

          {/* Темы вопросов */}
          <div className="mb-6">
            <h3 className={`font-semibold mb-3 ${textColor}`}>🧠 Темы вопросов</h3>
            
            <div className="mb-3">
              <p className={`text-sm mb-2 ${textSecondary}`}>Назначенные темы:</p>
              <div className="flex flex-wrap gap-2 mb-3">
                {userQuestionTags.length > 0 ? (
                  userQuestionTags.map(item => (
                    <div key={item.tag} className={`flex items-center gap-2 px-3 py-1 rounded-lg ${darkMode ? 'bg-blue-500/20' : 'bg-blue-100'}`}>
                      <span className={textColor}>{item.tag}</span>
                      <button
                        onClick={() => handleUnassignQuestionTag(item.tag)}
                        className="text-red-500 hover:text-red-400"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                ) : (
                  <p className={`text-sm ${textSecondary}`}>Нет назначенных тем вопросов</p>
                )}
              </div>
            </div>
            
            <div>
              <p className={`text-sm mb-2 ${textSecondary}`}>Назначить тему:</p>
              <div className="flex flex-wrap gap-2">
                {allQuestionTags
                  .filter(tag => !userQuestionTags.find(item => item.tag === tag))
                  .map(tag => (
                    <button
                      key={tag}
                      onClick={() => handleAssignQuestionTag(tag)}
                      className={`px-3 py-1 rounded-lg ${darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'} ${textColor} transition`}
                    >
                      + {tag}
                    </button>
                  ))}
              </div>
            </div>
          </div>

          {/* Назначить спринт */}
          <div className="mb-6">
            <h3 className={`font-semibold mb-3 ${textColor}`}>🎯 Назначить спринт</h3>
            <div className="flex gap-2">
              <select 
                id="sprint-select"
                className={`flex-1 px-4 py-2 rounded-lg border ${borderColor} ${cardBg} ${textColor}`}
              >
                <option value="">Выберите спринт...</option>
                {sprints.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
              <button 
                onClick={() => {
                  const select = document.getElementById('sprint-select');
                  const sprintId = parseInt(select.value);
                  if (sprintId) {
                    handleAssignSprint(selectedUser.user.id, sprintId);
                    select.value = '';
                  }
                }}
                className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
              >
                Назначить
              </button>
            </div>
          </div>

          {/* Активные спринты */}
          <div className="mb-6">
            <h3 className={`font-semibold mb-3 ${textColor}`}>Активные спринты</h3>
            <div className="space-y-3">
              {selectedUser.sprints && selectedUser.sprints.length > 0 ? (
                selectedUser.sprints.map(sprint => (
                  <div key={sprint.id} className={`p-4 rounded-lg border ${borderColor}`}>
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h4 className={`font-medium ${textColor}`}>{sprint.name}</h4>
                        <span className={`text-sm ${textSecondary}`}>{sprint.status}</span>
                      </div>
                      <button 
                        onClick={() => handleUnassignSprint(selectedUser.user.id, sprint.id)}
                        className="text-red-500 hover:text-red-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className={`flex-1 h-2 rounded-full ${darkMode ? 'bg-gray-700' : 'bg-gray-200'}`}>
                        <div className="h-full bg-blue-500 rounded-full" style={{ width: `${sprint.progress}%` }} />
                      </div>
                      <span className={`text-sm ${textSecondary}`}>{sprint.progress}%</span>
                    </div>
                  </div>
                ))
              ) : (
                <p className={`text-center py-4 ${textSecondary}`}>Нет назначенных спринтов</p>
              )}
            </div>
          </div>

          {/* Выполненные задачи */}
          <div>
            <h3 className={`font-semibold mb-3 ${textColor}`}>Последние выполненные задачи</h3>
            <div className="space-y-2">
              {selectedUser.tasks && selectedUser.tasks.length > 0 ? (
                selectedUser.tasks.map(task => (
                  <div key={task.id} className={`flex items-center justify-between p-3 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                    <div className="flex items-center gap-3">
                      <CheckSquare className="w-5 h-5 text-green-500" />
                      <span className={textColor}>{task.name}</span>
                    </div>
                    <span className={textSecondary}>{task.completed_at}</span>
                  </div>
                ))
              ) : (
                <p className={`text-center py-4 ${textSecondary}`}>Нет выполненных задач</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

  const NotesView = () => (
  <div>
    <div className="flex justify-between items-center mb-6">
      <h2 className={`text-2xl font-bold ${textColor}`}>Заметки</h2>
      <button
        onClick={() => {
          setEditingItem(null);
          setShowModal('createNote');
        }}
        className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
      >
        <Plus className="w-5 h-5" />
        Создать заметку
      </button>
    </div>

    {loading ? (
      <div className="text-center py-12">Загрузка...</div>
    ) : (
      <div className="grid gap-4">
        {notes.map(note => (
          <div key={note.id} className={`${cardBg} p-6 rounded-lg border ${borderColor}`}>
            <div className="flex justify-between items-start mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className={`text-xl font-semibold ${textColor}`}>{note.title}</h3>
                  {note.saved_to_migration && (
                    <span className="px-2 py-1 text-xs bg-gray-500 text-white rounded">
                      🔒 В миграции
                    </span>
                  )}
                  {note.is_public && (
                    <span className="px-2 py-1 text-xs bg-green-500 text-white rounded">
                      👁️ Публичная
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-1 mb-2">
                  {note.tags?.map(tag => (
                    <span 
                      key={tag} 
                      className={`text-xs px-2 py-1 rounded ${darkMode ? 'bg-gray-700' : 'bg-gray-200'} ${textSecondary}`}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <p className={`text-sm ${textSecondary} line-clamp-2`}>
                  {note.content.substring(0, 150)}...
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setEditingItem(note);
                    setShowModal('editNote');
                  }}
                  className="p-2 text-blue-500 hover:bg-blue-500/10 rounded-lg"
                >
                  <Edit2 className="w-5 h-5" />
                </button>
                <button 
                  onClick={() => handleDeleteNote(note.id)}
                  className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
);

  const NoteModal = () => {
  if (!showModal || (!showModal.includes('Note'))) return null;
  const isEdit = showModal === 'editNote';

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    // Парсим теги из строки, разделенной запятыми
    const tagsString = formData.get('tags');
    const tags = tagsString ? tagsString.split(',').map(t => t.trim()).filter(t => t) : [];
    
    const data = {
      title: formData.get('title'),
      content: formData.get('content'),
      tags: tags,
      is_public: formData.get('is_public') === 'on',
    };

    if (isEdit) {
      handleUpdateNote(editingItem.id, data);
    } else {
      handleCreateNote(data);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <form onSubmit={handleSubmit} className={`${cardBg} rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto`}>
        <div className={`sticky top-0 ${cardBg} border-b ${borderColor} p-6 flex justify-between items-center`}>
          <h2 className={`text-xl font-bold ${textColor}`}>
            {isEdit ? 'Редактировать заметку' : 'Создать заметку'}
          </h2>
          <button type="button" onClick={() => setShowModal(null)} className={textSecondary}>
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div>
            <label className={`block mb-2 text-sm font-medium ${textColor}`}>Название</label>
            <input
              type="text"
              name="title"
              required
              defaultValue={isEdit ? editingItem?.title : ''}
              className={`w-full px-4 py-2 rounded-lg border ${borderColor} ${cardBg} ${textColor}`}
              placeholder="Например: Асинхронность в JavaScript"
            />
          </div>

          <div>
            <label className={`block mb-2 text-sm font-medium ${textColor}`}>Теги (через запятую)</label>
            <input
              type="text"
              name="tags"
              defaultValue={isEdit ? editingItem?.tags?.join(', ') : ''}
              className={`w-full px-4 py-2 rounded-lg border ${borderColor} ${cardBg} ${textColor}`}
              placeholder="JavaScript, React, Async"
            />
          </div>

          <div>
            <label className={`flex items-center gap-2 cursor-pointer ${textColor}`}>
              <input
                type="checkbox"
                name="is_public"
                defaultChecked={isEdit ? editingItem?.is_public : false}
                className="w-5 h-5"
              />
              <span>Публичная заметка (доступна гостям)</span>
            </label>
          </div>

          <div>
            <label className={`block mb-2 text-sm font-medium ${textColor}`}>Контент (Markdown)</label>
            <textarea
              name="content"
              required
              defaultValue={isEdit ? editingItem?.content : ''}
              className={`w-full px-4 py-2 rounded-lg border ${borderColor} ${cardBg} ${textColor} font-mono text-sm`}
              rows={20}
              placeholder="# Заголовок&#10;&#10;Текст заметки в Markdown..."
            />
          </div>
        </div>

        <div className={`border-t ${borderColor} p-6 flex justify-end gap-3`}>
          <button
            type="button"
            onClick={() => setShowModal(null)}
            className={`px-6 py-2 rounded-lg border ${borderColor} ${textColor}`}
          >
            Отмена
          </button>
          <button type="submit" className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 flex items-center gap-2">
            <Save className="w-4 h-4" />
            {isEdit ? 'Сохранить' : 'Создать'}
          </button>
        </div>
      </form>
    </div>
  );
};

  // Sprints View
  const SprintsView = () => (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className={`text-2xl font-bold ${textColor}`}>Спринты</h2>
        <button
          onClick={() => {
            setEditingItem(null);
            setShowModal('createSprint');
          }}
          className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
        >
          <Plus className="w-5 h-5" />
          Создать спринт
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12">Загрузка...</div>
      ) : (
        <div className="grid gap-4">
          {sprints.map(sprint => (
            <div key={sprint.id} className={`${cardBg} p-6 rounded-lg border ${borderColor}`}>
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <h3 className={`text-xl font-semibold mb-2 ${textColor}`}>{sprint.name}</h3>
                  <p className={textSecondary}>{sprint.description}</p>
                  <div className="flex items-center gap-4 mt-2 text-sm">
                    <span className={`flex items-center gap-1 ${textSecondary}`}>
                      <Calendar className="w-4 h-4" />
                      {sprint.duration_days} дней
                    </span>
                    <span className={`flex items-center gap-1 ${textSecondary}`}>
                      <CheckSquare className="w-4 h-4" />
                      {tasks[sprint.id]?.length || 0} задач
                    </span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setEditingItem(sprint);
                      setShowModal('editSprint');
                    }}
                    className="p-2 text-blue-500 hover:bg-blue-500/10 rounded-lg"
                  >
                    <Edit2 className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => {
                      if (selectedSprint === sprint.id) {
                        setSelectedSprint(null);
                      } else {
                        setSelectedSprint(sprint.id);
                        loadSprintTasks(sprint.id);
                      }
                    }}
                    className="p-2 text-green-500 hover:bg-green-500/10 rounded-lg"
                  >
                    <CheckSquare className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={() => handleDeleteSprint(sprint.id)}
                    className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {selectedSprint === sprint.id && (
                <div className={`mt-4 pt-4 border-t ${borderColor}`}>
                  <div className="flex justify-between items-center mb-3">
                    <h4 className={`font-semibold ${textColor}`}>Задачи</h4>
                    <button
                      onClick={() => {
                        setEditingItem({ sprint_id: sprint.id });
                        setShowModal('createTask');
                      }}
                      className="text-sm text-blue-500 hover:text-blue-400"
                    >
                      + Добавить задачу
                    </button>
                  </div>
                  <div className="space-y-2">
                    {(tasks[sprint.id] || []).map((task, index) => (
                      <div key={task.id} className={`flex items-center justify-between p-3 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                        <div className="flex items-center gap-3">
                          <span className={textSecondary}>#{index + 1}</span>
                          <span className={textColor}>{task.name}</span>
                          <span className={`text-xs px-2 py-1 rounded ${darkMode ? 'bg-gray-600' : 'bg-gray-200'} ${textSecondary}`}>
                            {task.type}
                          </span>
                          <span className={`flex items-center gap-1 text-sm ${textSecondary}`}>
                            <Clock className="w-4 h-4" />
                            {task.time_minutes} мин
                          </span>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              setEditingItem(task);
                              setShowModal('editTask');
                            }}
                            className="text-blue-500 hover:text-blue-400"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => handleDeleteTask(task.id, sprint.id)}
                            className="text-red-500 hover:text-red-400"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                    {(!tasks[sprint.id] || tasks[sprint.id].length === 0) && (
                      <p className={`text-center py-4 ${textSecondary}`}>Нет задач</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );

  // Tasks View
  const TasksView = () => {
    const tasksBySprint = allTasks.reduce((acc, task) => {
      if (!acc[task.sprint_id]) {
        acc[task.sprint_id] = [];
      }
      acc[task.sprint_id].push(task);
      return acc;
    }, {});

    return (
      <div>
        <div className="flex justify-between items-center mb-6">
          <h2 className={`text-2xl font-bold ${textColor}`}>Все задачи</h2>
          <div className="flex items-center gap-2">
            <span className={`text-sm ${textSecondary}`}>
              Всего: {allTasks.length} задач
            </span>
          </div>
        </div>

        {Object.entries(tasksBySprint).map(([sprintId, sprintTasks]) => {
          const sprint = sprints.find(s => s.id === parseInt(sprintId));
          if (!sprint) return null;

          return (
            <div key={sprintId} className={`${cardBg} p-6 rounded-lg border ${borderColor} mb-4`}>
              <h3 className={`text-lg font-semibold mb-4 ${textColor}`}>
                {sprint.name}
                <span className={`ml-2 text-sm ${textSecondary}`}>
                  ({sprintTasks.length} задач)
                </span>
              </h3>
              <div className="space-y-2">
                {sprintTasks.map((task, index) => (
                  <div key={task.id} className={`flex items-center justify-between p-4 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                    <div className="flex items-center gap-4">
                      <span className={`font-mono ${textSecondary}`}>#{task.order_index}</span>
                      <div>
                        <div className={`font-medium ${textColor}`}>{task.name}</div>
                        <div className={`text-sm ${textSecondary}`}>{task.description}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className={`text-xs px-2 py-1 rounded ${darkMode ? 'bg-gray-600' : 'bg-gray-200'} ${textSecondary}`}>
                        {task.type}
                      </span>
                      <span className={`flex items-center gap-1 text-sm ${textSecondary}`}>
                        <Clock className="w-4 h-4" />
                        {task.time_minutes} мин
                      </span>
                      <button
                        onClick={() => {
                          setEditingItem(task);
                          setShowModal('editTask');
                        }}
                        className="p-2 text-blue-500 hover:bg-blue-500/10 rounded-lg"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleDeleteTask(task.id, task.sprint_id)}
                        className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  // Create/Edit Sprint Modal
  const SprintModal = () => {
    if (!showModal || (!showModal.includes('Sprint'))) return null;
    const isEdit = showModal === 'editSprint';

    const handleSubmit = (e) => {
      e.preventDefault();
      const formData = new FormData(e.target);
      const data = {
        name: formData.get('name'),
        description: formData.get('description'),
        duration_days: parseInt(formData.get('duration_days')),
      };

      if (isEdit) {
        handleUpdateSprint(editingItem.id, data);
      } else {
        handleCreateSprint(data);
      }
    };

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <form onSubmit={handleSubmit} className={`${cardBg} rounded-lg max-w-2xl w-full`}>
          <div className={`border-b ${borderColor} p-6 flex justify-between items-center`}>
            <h2 className={`text-xl font-bold ${textColor}`}>
              {isEdit ? 'Редактировать спринт' : 'Создать спринт'}
            </h2>
            <button type="button" onClick={() => setShowModal(null)} className={textSecondary}>
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="p-6 space-y-4">
            <div>
              <label className={`block mb-2 text-sm font-medium ${textColor}`}>Название</label>
              <input
                type="text"
                name="name"
                required
                defaultValue={isEdit ? editingItem?.name : ''}
                className={`w-full px-4 py-2 rounded-lg border ${borderColor} ${cardBg} ${textColor}`}
                placeholder="Например: Основы JavaScript"
              />
            </div>
            <div>
              <label className={`block mb-2 text-sm font-medium ${textColor}`}>Описание</label>
              <textarea
                name="description"
                defaultValue={isEdit ? editingItem?.description : ''}
                className={`w-full px-4 py-2 rounded-lg border ${borderColor} ${cardBg} ${textColor}`}
                rows={3}
                placeholder="Краткое описание спринта..."
              />
            </div>
            <div>
              <label className={`block mb-2 text-sm font-medium ${textColor}`}>Длительность (дней)</label>
              <input
                type="number"
                name="duration_days"
                required
                defaultValue={isEdit ? editingItem?.duration_days : 14}
                className={`w-full px-4 py-2 rounded-lg border ${borderColor} ${cardBg} ${textColor}`}
              />
            </div>
          </div>

          <div className={`border-t ${borderColor} p-6 flex justify-end gap-3`}>
            <button
              type="button"
              onClick={() => setShowModal(null)}
              className={`px-6 py-2 rounded-lg border ${borderColor} ${textColor}`}
            >
              Отмена
            </button>
            <button type="submit" className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 flex items-center gap-2">
              <Save className="w-4 h-4" />
              {isEdit ? 'Сохранить' : 'Создать'}
            </button>
          </div>
        </form>
      </div>
    );
  };

  // Create/Edit Task Modal
  const TaskModal = () => {
    if (!showModal || (!showModal.includes('Task'))) return null;
    const isEdit = showModal === 'editTask';

    const handleSubmit = (e) => {
      e.preventDefault();
      const formData = new FormData(e.target);
      const data = {
        sprint_id: parseInt(formData.get('sprint_id')),
        name: formData.get('name'),
        description: formData.get('description'),
        type: formData.get('type'),
        content: formData.get('content'),
        content_url: formData.get('content_url'),
        time_minutes: parseInt(formData.get('time_minutes')),
      };

      if (isEdit) {
        handleUpdateTask(editingItem.id, data);
      } else {
        handleCreateTask(data);
      }
    };

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <form onSubmit={handleSubmit} className={`${cardBg} rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto`}>
          <div className={`sticky top-0 ${cardBg} border-b ${borderColor} p-6 flex justify-between items-center`}>
            <h2 className={`text-xl font-bold ${textColor}`}>
              {isEdit ? 'Редактировать задачу' : 'Создать задачу'}
            </h2>
            <button type="button" onClick={() => setShowModal(null)} className={textSecondary}>
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="p-6 space-y-4">
            {!isEdit && (
              <div>
                <label className={`block mb-2 text-sm font-medium ${textColor}`}>Спринт</label>
                <select
                  name="sprint_id"
                  required
                  defaultValue={editingItem?.sprint_id || ''}
                  className={`w-full px-4 py-2 rounded-lg border ${borderColor} ${cardBg} ${textColor}`}
                >
                  <option value="">Выберите спринт...</option>
                  {sprints.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
            )}
            {isEdit && (
              <input type="hidden" name="sprint_id" value={editingItem?.sprint_id} />
            )}
            <div>
              <label className={`block mb-2 text-sm font-medium ${textColor}`}>Название</label>
              <input
                type="text"
                name="name"
                required
                defaultValue={isEdit ? editingItem?.name : ''}
                className={`w-full px-4 py-2 rounded-lg border ${borderColor} ${cardBg} ${textColor}`}
                placeholder="Например: Введение в переменные"
              />
            </div>
            <div>
              <label className={`block mb-2 text-sm font-medium ${textColor}`}>Тип задачи</label>
              <select
                name="type"
                required
                defaultValue={isEdit ? editingItem?.type : 'article'}
                className={`w-full px-4 py-2 rounded-lg border ${borderColor} ${cardBg} ${textColor}`}
              >
                <option value="article">Статья</option>
                <option value="youtube">YouTube видео</option>
                <option value="telegram">Telegram материал</option>
                <option value="task">Практическая задача</option>
              </select>
            </div>
            <div>
              <label className={`block mb-2 text-sm font-medium ${textColor}`}>Время (минут)</label>
              <input
                type="number"
                name="time_minutes"
                required
                defaultValue={isEdit ? editingItem?.time_minutes : 30}
                className={`w-full px-4 py-2 rounded-lg border ${borderColor} ${cardBg} ${textColor}`}
              />
            </div>
            <div>
              <label className={`block mb-2 text-sm font-medium ${textColor}`}>Описание</label>
              <textarea
                name="description"
                defaultValue={isEdit ? editingItem?.description : ''}
                className={`w-full px-4 py-2 rounded-lg border ${borderColor} ${cardBg} ${textColor}`}
                rows={3}
                placeholder="Краткое описание задачи..."
              />
            </div>
            <div>
              <label className={`block mb-2 text-sm font-medium ${textColor}`}>Контент (Markdown)</label>
              <textarea
                name="content"
                defaultValue={isEdit ? editingItem?.content : ''}
                className={`w-full px-4 py-2 rounded-lg border ${borderColor} ${cardBg} ${textColor} font-mono text-sm`}
                rows={10}
                placeholder="# Заголовок&#10;&#10;Текст задачи в Markdown..."
              />
            </div>
            <div>
              <label className={`block mb-2 text-sm font-medium ${textColor}`}>URL контента (опционально)</label>
              <input
                type="text"
                name="content_url"
                defaultValue={isEdit ? editingItem?.content_url : ''}
                className={`w-full px-4 py-2 rounded-lg border ${borderColor} ${cardBg} ${textColor}`}
                placeholder="https://..."
              />
            </div>
          </div>

          <div className={`border-t ${borderColor} p-6 flex justify-end gap-3`}>
            <button
              type="button"
              onClick={() => setShowModal(null)}
              className={`px-6 py-2 rounded-lg border ${borderColor} ${textColor}`}
            >
              Отмена
            </button>
            <button type="submit" className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 flex items-center gap-2">
              <Save className="w-4 h-4" />
              {isEdit ? 'Сохранить' : 'Создать'}
            </button>
          </div>
        </form>
      </div>
    );
  };

  return (
    <div className={`min-h-screen ${bgColor}`}>
      <Sidebar />
      <div className="ml-64 p-8">
        {activeView === 'users' && <UsersView />}
        {activeView === 'sprints' && <SprintsView />}
        {activeView === 'tasks' && <TasksView />}
        {activeView === 'notes' && <NotesView />}
        {activeView === 'questions' && (
          <AdminQuestionsView
            darkMode={darkMode}
            cardBg={cardBg}
            textColor={textColor}
            textSecondary={textSecondary}
            borderColor={borderColor}
            hoverBg={hoverBg}
            bgColor={bgColor}
          />
        )}
      </div>

      {selectedUser && <UserDetailsModal />}
      {showModal && showModal.includes('Sprint') && <SprintModal />}
      {showModal && showModal.includes('Task') && <TaskModal />}
      {showModal && showModal.includes('Note') && <NoteModal />}
    </div>
  );
};

export default AdminPanel;

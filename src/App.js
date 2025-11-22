import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';
import { api, setAuthToken, setCurrentUser, API_BASE_URL_EXPORT } from './api';
import NoteView from './NoteView';
import AdminPanel from './AdminPanel';
import TheoryTab from './TheoryTab';
import TasksTab from './TasksTab';
import TaskDetail from './TaskDetail';
import AccountTab from './AccountTab';
import NavigationBar from './NavigationBar';
import GuestPrompt from './GuestPrompt';
import QuestionsTab from './QuestionsTab';
import WorkTab from './WorkTab';

const App = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('tasks');
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('theme');
    return saved === 'dark';
  });
  const [selectedNote, setSelectedNote] = useState(null);
  const [selectedTask, setSelectedTask] = useState(null);
  const [showSettings, setShowSettings] = useState(false);
  const [expandedSprints, setExpandedSprints] = useState([]);
  const [noteFilters, setNoteFilters] = useState({ view: 'all', tags: [] });
  const [searchQuery, setSearchQuery] = useState('');
  
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isGuest, setIsGuest] = useState(false);
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);
  
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState(null);
  const [sprints, setSprints] = useState([]);
  const [sprintTasks, setSprintTasks] = useState({});
  const [notes, setNotes] = useState([]);
  const [availableTags, setAvailableTags] = useState([]);
  const [achievements, setAchievements] = useState([]);
  
  const [loading, setLoading] = useState({ notes: false, sprints: false, user: false });

  const [isAdmin, setIsAdmin] = useState(false);

  const [taskSolutions, setTaskSolutions] = useState([]);
  
  useEffect(() => {
    handleAuth();

    const tg = window.Telegram?.WebApp;
    if (tg) {
      tg.ready();
      tg.expand(); // Развернуть на весь экран
      
      // --- ИСПРАВЛЕНИЕ: Оборачиваем в try-catch или проверяем версию ---
      try {
        // Этот метод доступен только с версии 6.2
        // Если версия ниже (например 6.0), он выбрасывает ошибку
        if (tg.isVersionAtLeast && tg.isVersionAtLeast('6.2')) {
           tg.enableClosingConfirmation();
        } else {
           console.warn('Closing confirmation not supported in this version');
        }
      } catch (e) {
        console.error('Telegram API Error:', e);
      }
      
      try {
        // Установить цвет заголовка (доступно с версии 6.1)
        if (tg.isVersionAtLeast && tg.isVersionAtLeast('6.1')) {
            tg.setHeaderColor(darkMode ? '#111827' : '#f9fafb');
            tg.setBackgroundColor(darkMode ? '#111827' : '#f9fafb');
        }
      } catch (e) {
         console.error('Color setting error:', e);
      }
    }
  }, []);

  const handleNoteClick = async (note) => {
    navigate(`/note/${note.id}`);
  };
  
  const handleInternalLinkClick = async (linkText) => {
    navigate(`/note/${encodeURIComponent(linkText)}`);
    setActiveTab('theory');
  };

  const handleAuth = async () => {
    try {
      const tg = window.Telegram?.WebApp;
      const telegramUser = tg?.initDataUnsafe?.user;
      
      if (!telegramUser) {
        await loginUser('1', 'Test User');
        return;
      }

      console.log("Telegram User Data:", {
        id: telegramUser.id,
        username: telegramUser.username,
        first_name: telegramUser.first_name,
        last_name: telegramUser.last_name
      });

      await loginUser(
        telegramUser.id.toString(),
        telegramUser.first_name + (telegramUser.last_name ? ' ' + telegramUser.last_name : '')
      );
    } catch (error) {
      console.error('Auth failed:', error);
    }
  };

  const loginUser = async (telegramId, name) => {
    try {
      const response = await fetch(`${API_BASE_URL_EXPORT}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ telegram_id: telegramId, name }),
      });

      const data = await response.json();
      setAuthToken(data.token);
      setCurrentUser(data.user);
      setIsGuest(data.is_guest);
      setIsAuthenticated(true);

      await loadUserSettings();

      loadUserData();
      loadSprints();
      loadNotes();
      loadTags();
      loadAchievements();
    } catch (error) {
      console.error('Login failed:', error);
    }
  };
  
  useEffect(() => {
    loadNotes();
  }, [noteFilters, searchQuery]);

  const loadUserData = async () => {
    try {
      setLoading(prev => ({ ...prev, user: true }));
      const [userData, statsData] = await Promise.all([
        api.getMe(),
        api.getStats(),
      ]);
      setUser(userData);
      setStats(statsData);
      
      if (userData?.role === 'admin') {
        setIsAdmin(true);
      }
    } catch (error) {
      console.error('Failed to load user data:', error);
      setUser({ id: 1, name: 'Имя Фамилия', status: '-' });
      setStats({ total_time_formatted: '00ч 00м', current_sprint: 1, tasks_completed: 0 });
    } finally {
      setLoading(prev => ({ ...prev, user: false }));
    }
  };

  const loadUserSettings = async () => {
    try {
      const settings = await api.getSettings();
      setDarkMode(settings.theme === 'dark');
    } catch (error) {
      console.error('Failed to load settings:', error);
    }
  };

  const loadSprints = async () => {
    try {
      setLoading(prev => ({ ...prev, sprints: true }));
      const data = await api.getSprints();
      setSprints(data.sprints || []);
    } catch (error) {
      console.error('Failed to load sprints:', error);
      setSprints([
        { id: 1, name: 'Спринт 1: Основы', status: 'active', progress: 60, tasks_count: 3, tasks_completed: 2 },
        { id: 2, name: 'Спринт 2: React', status: 'locked', progress: 0, tasks_count: 2, tasks_completed: 0 },
      ]);
    } finally {
      setLoading(prev => ({ ...prev, sprints: false }));
    }
  };

  const loadSprintTasks = async (sprintId) => {
    if (sprintTasks[sprintId]) return;
    try {
      const data = await api.getSprintTasks(sprintId);
      setSprintTasks(prev => ({ ...prev, [sprintId]: data.tasks || [] }));
    } catch (error) {
      console.error('Failed to load tasks:', error);
      setSprintTasks(prev => ({
        ...prev,
        [sprintId]: [
          { id: 1, name: 'Введение в JavaScript', type: 'youtube', time_formatted: '45 мин', completed: true },
          { id: 2, name: 'Переменные и типы данных', type: 'article', time_formatted: '30 мин', completed: false },
        ]
      }));
    }
  };

  const loadNotes = async () => {
    try {
      setLoading(prev => ({ ...prev, notes: true }));
      const data = await api.getNotes({
        search: searchQuery,
        view: noteFilters.view,
        tags: noteFilters.tags,
      });
      setNotes(data.notes || []);
      
      if (data.is_guest && data.notes?.length >= 5) {
        setShowAuthPrompt(true);
      }
    } catch (error) {
      console.error('Failed to load notes:', error);
      setNotes([
        { id: 1, title: 'Асинхронность в JavaScript', tags: ['JavaScript', 'Async'], preview: 'Промисы, async/await...', favorite: true, read: true },
        { id: 2, title: 'CSS Grid Layout', tags: ['CSS', 'Layout'], preview: 'Мощная система макетирования...', favorite: false, read: false },
      ]);
    } finally {
      setLoading(prev => ({ ...prev, notes: false }));
    }
  };

  const loadTags = async () => {
    try {
      const data = await api.getTags();
      setAvailableTags(data.tags || []);
    } catch (error) {
      console.error('Failed to load tags:', error);
      setAvailableTags(['JavaScript', 'React', 'CSS', 'Async', 'Layout']);
    }
  };

  const loadAchievements = async () => {
    try {
      const data = await api.getAchievements();
      setAchievements(data.achievements || []);
    } catch (error) {
      console.error('Failed to load achievements:', error);
      setAchievements([
        { id: 1, name: 'Первый спринт', icon: '🎯', unlocked: true },
        { id: 2, name: 'Мок собес', icon: '💼', unlocked: true },
        { id: 3, name: 'Код-ревью', icon: '👀', unlocked: false },
      ]);
    }
  };

  const toggleSprintExpand = async (id) => {
    const isExpanded = expandedSprints.includes(id);
    setExpandedSprints(prev => 
      isExpanded ? prev.filter(s => s !== id) : [...prev, id]
    );
    if (!isExpanded) {
      await loadSprintTasks(id);
    }
  };

  const toggleTag = (tag) => {
    setNoteFilters(prev => ({
      ...prev,
      tags: prev.tags.includes(tag) 
        ? prev.tags.filter(t => t !== tag)
        : [...prev.tags, tag]
    }));
  };

  const handleTaskClick = async (task) => {
    const fullTask = await api.getTask(task.id);
    setSelectedTask(fullTask);
    
    if (fullTask.type === 'task') {
      const data = await api.getTaskSolutions(task.id);
      setTaskSolutions(data.solutions || []);
    }
  };

  const toggleTaskComplete = async (taskId, isCompleted) => {
    try {
      if (isCompleted) {
        await api.uncompleteTask(taskId);
      } else {
        await api.completeTask(taskId);
      }
      setSelectedTask(prev => ({ ...prev, completed: !isCompleted }));
      loadSprints();
      if (selectedTask?.sprint_id) {
        loadSprintTasks(selectedTask.sprint_id);
      }
    } catch (error) {
      console.error('Failed to toggle task:', error);
    }
  };

  const handleThemeToggle = async () => {
    const newTheme = darkMode ? 'light' : 'dark';
    try {
      localStorage.setItem('theme', newTheme);
      setDarkMode(!darkMode);
      await api.updateSettings({ theme: newTheme });
      
      const tg = window.Telegram?.WebApp;
      if (tg) {
        const isDark = newTheme === 'dark';
        tg.setHeaderColor(isDark ? '#111827' : '#f9fafb');
        tg.setBackgroundColor(isDark ? '#111827' : '#f9fafb');
      }
    } catch (error) {
      console.error('Failed to update theme:', error);
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSelectedNote(null);
    setSelectedTask(null);
    setShowSettings(false);
  };

  const bgColor = darkMode ? 'bg-gray-900' : 'bg-gray-50';
  const cardBg = darkMode ? 'bg-gray-800' : 'bg-white';
  const textColor = darkMode ? 'text-white' : 'text-gray-900';
  const textSecondary = darkMode ? 'text-gray-400' : 'text-gray-600';
  const borderColor = darkMode ? 'border-gray-700' : 'border-gray-200';

  if (isAdmin) {
    return (
      <AdminPanel 
        darkMode={darkMode}
        bgColor={bgColor}
        cardBg={cardBg}
        textColor={textColor}
        textSecondary={textSecondary}
        borderColor={borderColor}
      />
    );
  }

  return (
    <div className={`min-h-screen ${bgColor} ${textColor}`}>
      <Routes>
        <Route path="/" element={
          <div className={`min-h-screen ${bgColor} ${textColor} pb-20`}>
            {activeTab === 'theory' && !selectedNote && (
              <TheoryTab
                darkMode={darkMode}
                cardBg={cardBg}
                textColor={textColor}
                textSecondary={textSecondary}
                borderColor={borderColor}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                availableTags={availableTags}
                noteFilters={noteFilters}
                toggleTag={toggleTag}
                setNoteFilters={setNoteFilters}
                loading={loading.notes}
                notes={notes}
                handleNoteClick={handleNoteClick}
              />
            )}

            {activeTab === 'tasks' && !selectedTask && (
              <TasksTab
                darkMode={darkMode}
                cardBg={cardBg}
                textColor={textColor}
                textSecondary={textSecondary}
                borderColor={borderColor}
                loading={loading.sprints}
                sprints={sprints}
                expandedSprints={expandedSprints}
                toggleSprintExpand={toggleSprintExpand}
                sprintTasks={sprintTasks}
                handleTaskClick={handleTaskClick}
              />
            )}

            {activeTab === 'tasks' && selectedTask && (
              <TaskDetail
                darkMode={darkMode}
                cardBg={cardBg}
                textColor={textColor}
                textSecondary={textSecondary}
                borderColor={borderColor}
                selectedTask={selectedTask}
                onBack={() => setSelectedTask(null)}
                toggleTaskComplete={toggleTaskComplete}
                handleInternalLinkClick={handleInternalLinkClick}
                taskSolutions={taskSolutions}
                setTaskSolutions={setTaskSolutions}
              />
            )}

            {activeTab === 'account' && (
              <AccountTab
                darkMode={darkMode}
                cardBg={cardBg}
                textColor={textColor}
                textSecondary={textSecondary}
                borderColor={borderColor}
                isGuest={isGuest}
                loading={loading.user}
                user={user}
                stats={stats}
                achievements={achievements}
                showSettings={showSettings}
                setShowSettings={setShowSettings}
                handleThemeToggle={handleThemeToggle}
              />
            )}

            {activeTab === 'questions' && (
              <QuestionsTab
                darkMode={darkMode}
                cardBg={cardBg}
                textColor={textColor}
                textSecondary={textSecondary}
                borderColor={borderColor}
              />
            )}

            {activeTab === 'work' && (
              <WorkTab
                darkMode={darkMode}
                cardBg={cardBg}
                textColor={textColor}
                textSecondary={textSecondary}
                borderColor={borderColor}
              />
            )}

            <NavigationBar
              activeTab={activeTab}
              onTabChange={handleTabChange}
              cardBg={cardBg}
              borderColor={borderColor}
              textSecondary={textSecondary}
            />

            {showAuthPrompt && (
              <GuestPrompt
                darkMode={darkMode}
                cardBg={cardBg}
                textColor={textColor}
                textSecondary={textSecondary}
                onClose={() => setShowAuthPrompt(false)}
              />
            )}
          </div>
        } />
        
        <Route path="/note/:identifier" element={
          <NoteView 
            darkMode={darkMode}
            onBack={() => navigate('/')}
          />
        } />
      </Routes>
    </div>
  );
};

export default () => (
  <BrowserRouter>
    <App />
  </BrowserRouter>
);

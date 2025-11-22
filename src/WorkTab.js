import React, { useState, useEffect } from 'react';
import { Briefcase, TrendingUp, FileText, Plus, Edit2, Trash2, X, Save, ExternalLink, MessageSquare, Calendar, CheckCircle, XCircle, Clock } from 'lucide-react';
import { api } from './api';

const WorkTab = ({ darkMode, cardBg, textColor, textSecondary, borderColor }) => {
  const [activeSubTab, setActiveSubTab] = useState('stats'); // stats, letters, activity, applications
  const [stats, setStats] = useState({ today: {}, week: {}, total: {} });
  const [coverLetters, setCoverLetters] = useState([]);
  const [activities, setActivities] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showLetterModal, setShowLetterModal] = useState(false);
  const [editingLetter, setEditingLetter] = useState(null);
  const [showActivityModal, setShowActivityModal] = useState(false);
  const [applicationFilter, setApplicationFilter] = useState('all');

  useEffect(() => {
    if (activeSubTab === 'stats') loadStats();
    if (activeSubTab === 'letters') loadCoverLetters();
    if (activeSubTab === 'activity') loadActivities();
    if (activeSubTab === 'applications') loadApplications();
  }, [activeSubTab, applicationFilter]);

  const loadStats = async () => {
    setLoading(true);
    try {
      const data = await api.work.getStats();
      setStats(data);
    } catch (error) {
      console.error('Failed to load stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadCoverLetters = async () => {
    setLoading(true);
    try {
      const data = await api.work.getCoverLetters();
      setCoverLetters(data.letters || []);
    } catch (error) {
      console.error('Failed to load cover letters:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadActivities = async () => {
    setLoading(true);
    try {
      const data = await api.work.getActivity();
      setActivities(data.activities || []);
    } catch (error) {
      console.error('Failed to load activities:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadApplications = async () => {
    setLoading(true);
    try {
      const data = await api.work.getApplications(applicationFilter);
      setApplications(data.applications || []);
    } catch (error) {
      console.error('Failed to load applications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteLetter = async (id) => {
    if (!window.confirm('Удалить это сопроводительное?')) return;
    try {
      await api.work.deleteCoverLetter(id);
      loadCoverLetters();
    } catch (error) {
      console.error('Failed to delete letter:', error);
    }
  };

  const getActionIcon = (actionType) => {
    switch(actionType) {
      case 'applied': return <Briefcase className="w-4 h-4 text-blue-500" />;
      case 'hr_response': return <MessageSquare className="w-4 h-4 text-green-500" />;
      case 'interview_scheduled': return <Calendar className="w-4 h-4 text-purple-500" />;
      case 'rejection': return <XCircle className="w-4 h-4 text-red-500" />;
      case 'offer': return <CheckCircle className="w-4 h-4 text-green-500" />;
      default: return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const getActionLabel = (actionType) => {
    switch(actionType) {
      case 'applied': return 'Отклик';
      case 'hr_response': return 'Ответ HR';
      case 'interview_scheduled': return 'Назначено интервью';
      case 'rejection': return 'Отказ';
      case 'offer': return 'Оффер';
      default: return actionType;
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'pending': return 'bg-yellow-500/20 text-yellow-500';
      case 'viewed': return 'bg-blue-500/20 text-blue-500';
      case 'rejected': return 'bg-red-500/20 text-red-500';
      case 'interview': return 'bg-purple-500/20 text-purple-500';
      case 'offer': return 'bg-green-500/20 text-green-500';
      default: return 'bg-gray-500/20 text-gray-500';
    }
  };

  const getStatusLabel = (status) => {
    switch(status) {
      case 'pending': return 'Ожидание';
      case 'viewed': return 'Просмотрено';
      case 'rejected': return 'Отказ';
      case 'interview': return 'Интервью';
      case 'offer': return 'Оффер';
      default: return status;
    }
  };

  const formatSalary = (from, to, currency) => {
    if (!from && !to) return 'Не указана';
    const curr = currency || 'RUR';
    if (from && to) return `${from.toLocaleString()} - ${to.toLocaleString()} ${curr}`;
    if (from) return `от ${from.toLocaleString()} ${curr}`;
    return `до ${to.toLocaleString()} ${curr}`;
  };

  return (
    <div className="flex flex-col h-full">
      {/* Sub-navigation */}
      <div className="flex gap-2 p-4 pb-0 overflow-x-auto">
        <button
          onClick={() => setActiveSubTab('stats')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition whitespace-nowrap ${
            activeSubTab === 'stats'
              ? 'bg-blue-500 text-white'
              : `${cardBg} ${textSecondary} border ${borderColor}`
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          Статистика
        </button>
        <button
          onClick={() => setActiveSubTab('letters')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition whitespace-nowrap ${
            activeSubTab === 'letters'
              ? 'bg-blue-500 text-white'
              : `${cardBg} ${textSecondary} border ${borderColor}`
          }`}
        >
          <FileText className="w-4 h-4" />
          Письма
        </button>
        <button
          onClick={() => setActiveSubTab('activity')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition whitespace-nowrap ${
            activeSubTab === 'activity'
              ? 'bg-blue-500 text-white'
              : `${cardBg} ${textSecondary} border ${borderColor}`
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          Активность
        </button>
        <button
          onClick={() => setActiveSubTab('applications')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition whitespace-nowrap ${
            activeSubTab === 'applications'
              ? 'bg-blue-500 text-white'
              : `${cardBg} ${textSecondary} border ${borderColor}`
          }`}
        >
          <Briefcase className="w-4 h-4" />
          Отклики
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {/* Статистика */}
        {activeSubTab === 'stats' && (
          <div className="space-y-4">
            <div className={`${cardBg} p-6 rounded-lg border ${borderColor}`}>
              <h3 className={`text-lg font-semibold mb-4 ${textColor}`}>Сегодня</h3>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p className={`text-sm ${textSecondary} mb-1`}>Откликов</p>
                  <p className={`text-3xl font-bold ${textColor}`}>{stats.today.total_applications || 0}</p>
                </div>
                <div>
                  <p className={`text-sm ${textSecondary} mb-1`}>Осталось</p>
                  <p className={`text-3xl font-bold ${textColor}`}>{stats.today.remaining || 200}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className={`p-3 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                  <p className={`text-sm ${textSecondary} mb-1`}>Ответов</p>
                  <p className={`text-xl font-bold ${textColor}`}>{stats.today.responses_received || 0}</p>
                </div>
                <div className={`p-3 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                  <p className={`text-sm ${textSecondary} mb-1`}>Интервью</p>
                  <p className={`text-xl font-bold ${textColor}`}>{stats.today.interviews_scheduled || 0}</p>
                </div>
              </div>
            </div>

            <div className={`${cardBg} p-6 rounded-lg border ${borderColor}`}>
              <h3 className={`text-lg font-semibold mb-4 ${textColor}`}>За неделю</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className={textSecondary}>Откликов</span>
                  <span className={`text-xl font-bold ${textColor}`}>{stats.week.total_applications || 0}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className={textSecondary}>Ответов</span>
                  <span className={`text-xl font-bold ${textColor}`}>{stats.week.responses_received || 0}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className={textSecondary}>Интервью</span>
                  <span className={`text-xl font-bold ${textColor}`}>{stats.week.interviews_scheduled || 0}</span>
                </div>
              </div>
            </div>

            <div className={`${cardBg} p-6 rounded-lg border ${borderColor}`}>
              <h3 className={`text-lg font-semibold mb-4 ${textColor}`}>Всего</h3>
              <div className="grid grid-cols-2 gap-3">
                <div className={`p-3 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-50'} text-center`}>
                  <p className={`text-2xl font-bold ${textColor}`}>{stats.total.total_applications || 0}</p>
                  <p className={`text-xs ${textSecondary}`}>Откликов</p>
                </div>
                <div className={`p-3 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-50'} text-center`}>
                  <p className={`text-2xl font-bold ${textColor}`}>{stats.total.active_applications || 0}</p>
                  <p className={`text-xs ${textSecondary}`}>Активных</p>
                </div>
                <div className={`p-3 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-50'} text-center`}>
                  <p className={`text-2xl font-bold ${textColor}`}>{stats.total.interviews || 0}</p>
                  <p className={`text-xs ${textSecondary}`}>Интервью</p>
                </div>
                <div className={`p-3 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-50'} text-center`}>
                  <p className={`text-2xl font-bold ${textColor}`}>{stats.total.offers || 0}</p>
                  <p className={`text-xs ${textSecondary}`}>Офферов</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Сопроводительные письма */}
        {activeSubTab === 'letters' && (
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className={`text-lg font-semibold ${textColor}`}>Сопроводительные</h3>
              <button
                onClick={() => {
                  setEditingLetter(null);
                  setShowLetterModal(true);
                }}
                className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
              >
                <Plus className="w-4 h-4" />
                Создать
              </button>
            </div>

            <div className="space-y-3">
              {coverLetters.map(letter => (
                <div key={letter.id} className={`${cardBg} p-4 rounded-lg border ${borderColor}`}>
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className={`font-semibold ${textColor}`}>{letter.title}</h4>
                        {letter.is_default && (
                          <span className="text-xs px-2 py-1 rounded bg-blue-500 text-white">По умолчанию</span>
                        )}
                      </div>
                      <p className={`text-sm ${textSecondary} line-clamp-2`}>{letter.content}</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setEditingLetter(letter);
                          setShowLetterModal(true);
                        }}
                        className="p-2 rounded hover:bg-blue-500/10"
                      >
                        <Edit2 className="w-4 h-4 text-blue-500" />
                      </button>
                      <button
                        onClick={() => handleDeleteLetter(letter.id)}
                        className="p-2 rounded hover:bg-red-500/10"
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              {coverLetters.length === 0 && (
                <p className={`text-center py-8 ${textSecondary}`}>Нет сопроводительных писем</p>
              )}
            </div>
          </div>
        )}

        {/* Активность */}
        {activeSubTab === 'activity' && (
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className={`text-lg font-semibold ${textColor}`}>Лог действий</h3>
              <button
                onClick={() => setShowActivityModal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
              >
                <Plus className="w-4 h-4" />
                Добавить
              </button>
            </div>

            <div className="space-y-2">
              {activities.map(activity => (
                <div key={activity.id} className={`${cardBg} p-4 rounded-lg border ${borderColor}`}>
                  <div className="flex items-start gap-3">
                    {getActionIcon(activity.action_type)}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-sm font-semibold ${textColor}`}>
                          {getActionLabel(activity.action_type)}
                        </span>
                        <span className={`text-xs ${textSecondary}`}>
                          {new Date(activity.created_at).toLocaleString('ru-RU')}
                        </span>
                      </div>
                      {activity.vacancy_title && (
                        <p className={`text-sm ${textColor} font-medium`}>{activity.vacancy_title}</p>
                      )}
                      {activity.company_name && (
                        <p className={`text-sm ${textSecondary}`}>{activity.company_name}</p>
                      )}
                      {activity.description && (
                        <p className={`text-sm ${textSecondary} mt-1`}>{activity.description}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              {activities.length === 0 && (
                <p className={`text-center py-8 ${textSecondary}`}>Нет записей</p>
              )}
            </div>
          </div>
        )}

        {/* Отклики */}
        {activeSubTab === 'applications' && (
          <div>
            <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
              {['all', 'pending', 'viewed', 'interview', 'offer', 'rejected'].map(status => (
                <button
                  key={status}
                  onClick={() => setApplicationFilter(status)}
                  className={`px-3 py-1 rounded-full text-sm whitespace-nowrap transition ${
                    applicationFilter === status
                      ? 'bg-blue-500 text-white'
                      : `${cardBg} ${textSecondary} border ${borderColor}`
                  }`}
                >
                  {status === 'all' ? 'Все' : getStatusLabel(status)}
                </button>
              ))}
            </div>

            <div className="space-y-3">
              {applications.map(app => (
                <div key={app.vacancy_id} className={`${cardBg} p-4 rounded-lg border ${borderColor}`}>
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex-1">
                      <h4 className={`font-semibold ${textColor} mb-1`}>{app.vacancy_title}</h4>
                      <p className={`text-sm ${textSecondary}`}>{app.company_name}</p>
                    </div>
                    {app.vacancy_url && (
                      <a
                        href={app.vacancy_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded hover:bg-blue-500/10"
                      >
                        <ExternalLink className="w-4 h-4 text-blue-500" />
                      </a>
                    )}
                  </div>
                  <div className="flex justify-between items-center">
                    <div className="space-y-1">
                      <p className={`text-sm ${textSecondary}`}>
                        {formatSalary(app.salary_from, app.salary_to, app.salary_currency)}
                      </p>
                      <p className={`text-xs ${textSecondary}`}>
                        Отклик: {new Date(app.applied_at).toLocaleDateString('ru-RU')}
                      </p>
                    </div>
                    <span className={`text-xs px-3 py-1 rounded-full ${getStatusColor(app.status)}`}>
                      {getStatusLabel(app.status)}
                    </span>
                  </div>
                </div>
              ))}
              {applications.length === 0 && (
                <p className={`text-center py-8 ${textSecondary}`}>Нет откликов</p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Letter Modal */}
      {showLetterModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className={`${cardBg} rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto`}>
            <div className={`sticky top-0 ${cardBg} border-b ${borderColor} p-4 flex justify-between items-center`}>
              <h3 className={`text-lg font-semibold ${textColor}`}>
                {editingLetter ? 'Редактировать письмо' : 'Новое письмо'}
              </h3>
              <button type="button" onClick={() => setShowLetterModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 space-y-4">
              <div>
                <label className={`block text-sm font-medium mb-1 ${textColor}`}>Название</label>
                <input
                  type="text"
                  id="letter-title"
                  defaultValue={editingLetter?.title}
                  className={`w-full px-3 py-2 rounded border ${borderColor} ${cardBg} ${textColor}`}
                />
              </div>
              <div>
                <label className={`block text-sm font-medium mb-1 ${textColor}`}>Текст письма</label>
                <textarea
                  id="letter-content"
                  defaultValue={editingLetter?.content}
                  rows={10}
                  className={`w-full px-3 py-2 rounded border ${borderColor} ${cardBg} ${textColor}`}
                />
              </div>
              <div>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="letter-is-default"
                    defaultChecked={editingLetter?.is_default}
                    className="rounded"
                  />
                  <span className={textColor}>Использовать по умолчанию</span>
                </label>
              </div>
            </div>
            <div className={`border-t ${borderColor} p-4 flex gap-2`}>
              <button
                onClick={(e) => {
                  e.preventDefault();
                  const data = {
                    title: document.getElementById('letter-title').value,
                    content: document.getElementById('letter-content').value,
                    is_default: document.getElementById('letter-is-default').checked,
                  };
                  (async () => {
                    try {
                      if (editingLetter?.id) {
                        await api.work.updateCoverLetter(editingLetter.id, data);
                      } else {
                        await api.work.createCoverLetter(data);
                      }
                      setShowLetterModal(false);
                      setEditingLetter(null);
                      loadCoverLetters();
                    } catch (error) {
                      console.error('Failed to save letter:', error);
                      alert('Ошибка сохранения');
                    }
                  })();
                }}
                className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
              >
                <Save className="w-4 h-4 inline mr-2" />
                Сохранить
              </button>
              <button
                onClick={() => setShowLetterModal(false)}
                className={`px-4 py-2 border ${borderColor} rounded-lg`}
              >
                Отмена
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Activity Modal */}
      {showActivityModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className={`${cardBg} rounded-lg max-w-lg w-full`}>
            <div className={`border-b ${borderColor} p-4 flex justify-between items-center`}>
              <h3 className={`text-lg font-semibold ${textColor}`}>Добавить действие</h3>
              <button onClick={() => setShowActivityModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 space-y-4">
              <div>
                <label className={`block text-sm font-medium mb-1 ${textColor}`}>Тип действия</label>
                <select
                  id="activity-type"
                  className={`w-full px-3 py-2 rounded border ${borderColor} ${cardBg} ${textColor}`}
                >
                  <option value="applied">Отклик</option>
                  <option value="hr_response">Ответ HR</option>
                  <option value="interview_scheduled">Назначено интервью</option>
                  <option value="rejection">Отказ</option>
                  <option value="offer">Оффер</option>
                  <option value="custom">Другое</option>
                </select>
              </div>
              <div>
                <label className={`block text-sm font-medium mb-1 ${textColor}`}>Вакансия</label>
                <input
                  type="text"
                  id="activity-vacancy"
                  className={`w-full px-3 py-2 rounded border ${borderColor} ${cardBg} ${textColor}`}
                  placeholder="Название вакансии"
                />
              </div>
              <div>
                <label className={`block text-sm font-medium mb-1 ${textColor}`}>Компания</label>
                <input
                  type="text"
                  id="activity-company"
                  className={`w-full px-3 py-2 rounded border ${borderColor} ${cardBg} ${textColor}`}
                  placeholder="Название компании"
                />
              </div>
              <div>
                <label className={`block text-sm font-medium mb-1 ${textColor}`}>Описание</label>
                <textarea
                  id="activity-description"
                  rows={3}
                  className={`w-full px-3 py-2 rounded border ${borderColor} ${cardBg} ${textColor}`}
                  placeholder="Дополнительная информация"
                />
              </div>
            </div>
            <div className={`border-t ${borderColor} p-4 flex gap-2`}>
              <button
                onClick={async () => {
                  const data = {
                    action_type: document.getElementById('activity-type').value,
                    vacancy_title: document.getElementById('activity-vacancy').value,
                    company_name: document.getElementById('activity-company').value,
                    description: document.getElementById('activity-description').value,
                    vacancy_id: '',
                  };
                  try {
                    await api.work.addActivity(data);
                    setShowActivityModal(false);
                    loadActivities();
                  } catch (error) {
                    console.error('Failed to add activity:', error);
                    alert('Ошибка добавления');
                  }
                }}
                className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
              >
                Добавить
              </button>
              <button
                onClick={() => setShowActivityModal(false)}
                className={`px-4 py-2 border ${borderColor} rounded-lg`}
              >
                Отмена
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WorkTab;

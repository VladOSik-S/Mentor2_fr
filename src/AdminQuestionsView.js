import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, X, Save, Loader } from 'lucide-react';
import { api } from './api';

const AdminQuestionsView = ({ 
  darkMode, 
  cardBg, 
  textColor, 
  textSecondary, 
  borderColor,
}) => {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);

  useEffect(() => {
    loadQuestions();
  }, []);

  const loadQuestions = async () => {
    setLoading(true);
    try {
      const data = await api.admin.getQuestions();
      setQuestions(data.questions || []);
    } catch (error) {
      console.error('Failed to load questions:', error);
      alert('Ошибка загрузки вопросов');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateQuestion = async (data) => {
    try {
      await api.admin.createQuestion(data);
      await loadQuestions();
      setShowModal(false);
      setEditingQuestion(null);
    } catch (error) {
      console.error('Failed to create question:', error);
      alert('Ошибка создания вопроса: ' + error.message);
    }
  };

  const handleUpdateQuestion = async (id, data) => {
    try {
      await api.admin.updateQuestion(id, data);
      await loadQuestions();
      setShowModal(false);
      setEditingQuestion(null);
    } catch (error) {
      console.error('Failed to update question:', error);
      alert('Ошибка обновления вопроса: ' + error.message);
    }
  };

  const handleDeleteQuestion = async (id) => {
    if (!window.confirm('Удалить этот вопрос?')) return;
    try {
      await api.admin.deleteQuestion(id);
      await loadQuestions();
    } catch (error) {
      console.error('Failed to delete question:', error);
      alert('Ошибка удаления вопроса: ' + error.message);
    }
  };

  const QuestionModal = () => {
    if (!showModal) return null;
    const isEdit = editingQuestion !== null;

    const handleSubmit = (e) => {
      e.preventDefault();
      const formData = new FormData(e.target);
      
      const tagsString = formData.get('tags');
      const tags = tagsString ? tagsString.split(',').map(t => t.trim()).filter(t => t) : [];
      
      const data = {
        question: formData.get('question'),
        answer: formData.get('answer'),
        tags: tags,
        difficulty: parseInt(formData.get('difficulty')),
      };

      if (isEdit) {
        handleUpdateQuestion(editingQuestion.id, data);
      } else {
        handleCreateQuestion(data);
      }
    };

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <form onSubmit={handleSubmit} className={`${cardBg} rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto`}>
          <div className={`sticky top-0 ${cardBg} border-b ${borderColor} p-6 flex justify-between items-center`}>
            <h2 className={`text-xl font-bold ${textColor}`}>
              {isEdit ? 'Редактировать вопрос' : 'Создать вопрос'}
            </h2>
            <button type="button" onClick={() => setShowModal(false)} className={textSecondary}>
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="p-6 space-y-4">
            <div>
              <label className={`block mb-2 text-sm font-medium ${textColor}`}>Вопрос</label>
              <textarea
                name="question"
                required
                defaultValue={isEdit ? editingQuestion?.question : ''}
                className={`w-full px-4 py-2 rounded-lg border ${borderColor} ${cardBg} ${textColor}`}
                rows={3}
                placeholder="Введите вопрос..."
              />
            </div>

            <div>
              <label className={`block mb-2 text-sm font-medium ${textColor}`}>Ответ</label>
              <textarea
                name="answer"
                required
                defaultValue={isEdit ? editingQuestion?.answer : ''}
                className={`w-full px-4 py-2 rounded-lg border ${borderColor} ${cardBg} ${textColor}`}
                rows={5}
                placeholder="Введите ответ..."
              />
            </div>

            <div>
              <label className={`block mb-2 text-sm font-medium ${textColor}`}>Теги (через запятую)</label>
              <input
                type="text"
                name="tags"
                defaultValue={isEdit ? editingQuestion?.tags?.join(', ') : ''}
                className={`w-full px-4 py-2 rounded-lg border ${borderColor} ${cardBg} ${textColor}`}
                placeholder="JavaScript, React, Async"
              />
            </div>

            <div>
              <label className={`block mb-2 text-sm font-medium ${textColor}`}>Сложность</label>
              <select
                name="difficulty"
                defaultValue={isEdit ? editingQuestion?.difficulty : 1}
                className={`w-full px-4 py-2 rounded-lg border ${borderColor} ${cardBg} ${textColor}`}
              >
                <option value="1">Легкий</option>
                <option value="2">Средний</option>
                <option value="3">Сложный</option>
              </select>
            </div>
          </div>

          <div className={`border-t ${borderColor} p-6 flex justify-end gap-3`}>
            <button
              type="button"
              onClick={() => setShowModal(false)}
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

  const getDifficultyLabel = (difficulty) => {
    switch(difficulty) {
      case 1: return 'Легкий';
      case 2: return 'Средний';
      case 3: return 'Сложный';
      default: return 'Неизвестно';
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch(difficulty) {
      case 1: return 'bg-green-500/20 text-green-500';
      case 2: return 'bg-yellow-500/20 text-yellow-500';
      case 3: return 'bg-red-500/20 text-red-500';
      default: return 'bg-gray-500/20 text-gray-500';
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className={`text-2xl font-bold ${textColor}`}>Вопросы</h2>
        <button
          onClick={() => {
            setEditingQuestion(null);
            setShowModal(true);
          }}
          className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
        >
          <Plus className="w-5 h-5" />
          Создать вопрос
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <Loader className="w-8 h-8 animate-spin text-blue-500 mx-auto" />
        </div>
      ) : (
        <div className="grid gap-4">
          {questions.map(question => (
            <div key={question.id} className={`${cardBg} p-6 rounded-lg border ${borderColor}`}>
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className={`text-lg font-semibold ${textColor}`}>{question.question}</h3>
                    <span className={`text-xs px-2 py-1 rounded-full ${getDifficultyColor(question.difficulty)}`}>
                      {getDifficultyLabel(question.difficulty)}
                    </span>
                  </div>
                  <p className={`text-sm ${textSecondary} mb-3 line-clamp-2`}>
                    {question.answer}
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {question.tags?.map(tag => (
                      <span 
                        key={tag} 
                        className={`text-xs px-2 py-1 rounded ${darkMode ? 'bg-gray-700' : 'bg-gray-200'} ${textSecondary}`}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setEditingQuestion(question);
                      setShowModal(true);
                    }}
                    className="p-2 text-blue-500 hover:bg-blue-500/10 rounded-lg"
                  >
                    <Edit2 className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={() => handleDeleteQuestion(question.id)}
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

      {showModal && <QuestionModal />}
    </div>
  );
};

export default AdminQuestionsView;

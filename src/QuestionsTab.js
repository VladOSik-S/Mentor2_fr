import React, { useState, useEffect } from 'react';
import { Brain, ChevronRight, ChevronLeft, Loader, Trophy, TrendingUp } from 'lucide-react';
import { api } from './api';

const QuestionsTab = ({ darkMode, cardBg, textColor, textSecondary, borderColor }) => {
  const [stats, setStats] = useState({ new: 0, learning: 0, reviewing: 0, mastered: 0, due: 0 });
  const [questions, setQuestions] = useState([]);
  const [availableTags, setAvailableTags] = useState([]);
  const [selectedTags, setSelectedTags] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [loading, setLoading] = useState(false);
  const [sessionQuestions, setSessionQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  
  const [currentPage, setCurrentPage] = useState(1);
  const questionsPerPage = 10;

  useEffect(() => {
    loadTags();
  }, []);

  useEffect(() => {
    loadQuestions();
  }, [selectedTags]);

  const loadQuestions = async () => {
    setLoading(true);
    try {
      const data = await api.questions.getAll('all', selectedTags);
      setQuestions(data.questions || []);
      setStats(data.stats || { new: 0, learning: 0, reviewing: 0, mastered: 0, due: 0 });
    } catch (error) {
      console.error('Failed to load questions:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadTags = async () => {
    try {
      const data = await api.questions.getTags();
      setAvailableTags(data.tags || []);
    } catch (error) {
      console.error('Failed to load tags:', error);
    }
  };

  const toggleTag = (tag) => {
    setSelectedTags(prev => 
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
    setCurrentPage(1);
  };

  const selectQuestionsForStudy = () => {
    // Разделяем вопросы по категориям
    const due = questions.filter(q => q.status === 'reviewing' || q.status === 'learning');
    const newQuestions = questions.filter(q => q.status === 'new');
    const mastered = questions.filter(q => q.status === 'mastered');
    
    // Сортируем due по дате следующего повторения (самые срочные первыми)
    const sortedDue = [...due].sort((a, b) => {
      const dateA = a.next_review ? new Date(a.next_review) : new Date(0);
      const dateB = b.next_review ? new Date(b.next_review) : new Date(0);
      return dateA - dateB;
    });
    
    // Оптимальное соотношение для сессии из 10 вопросов:
    // - 60% (6 вопросов) - reviewing/learning (самые срочные)
    // - 30% (3 вопроса) - новые вопросы
    // - 10% (1 вопрос) - mastered (для закрепления)
    
    const dueCount = Math.min(6, sortedDue.length);
    const newCount = Math.min(3, newQuestions.length);
    const masteredCount = 1;
    
    let selected = [
      ...sortedDue.slice(0, dueCount),
    ];
    
    // Добавляем новые вопросы
    const remainingSlots = 10 - selected.length;
    if (remainingSlots > 0) {
      selected = [
        ...selected,
        ...newQuestions.slice(0, Math.min(newCount, remainingSlots))
      ];
    }
    
    // Добавляем один mastered для закрепления (если еще есть место)
    const finalRemainingSlots = 10 - selected.length;
    if (finalRemainingSlots > 0 && mastered.length > 0) {
      // Выбираем mastered, которые давно не повторялись
      const sortedMastered = [...mastered].sort((a, b) => {
        const dateA = a.next_review ? new Date(a.next_review) : new Date(0);
        const dateB = b.next_review ? new Date(b.next_review) : new Date(0);
        return dateA - dateB;
      });
      selected = [
        ...selected,
        ...sortedMastered.slice(0, Math.min(masteredCount, finalRemainingSlots))
      ];
    }
    
    // Если все еще не набрали 10, добираем чем есть
    if (selected.length < 10) {
      const remaining = [
        ...sortedDue.slice(dueCount),
        ...newQuestions.slice(newCount),
        ...mastered.slice(masteredCount)
      ];
      selected = [
        ...selected,
        ...remaining.slice(0, 10 - selected.length)
      ];
    }
    
    return selected;
  };

  const startStudySession = () => {
    const selected = selectQuestionsForStudy();
    if (selected.length > 0) {
      setSessionQuestions(selected);
      setCurrentIndex(0);
      setCurrentQuestion(selected[0]);
      setShowAnswer(false);
    }
  };

  const handleAnswer = async (quality) => {
    try {
      await api.questions.answer(currentQuestion.id, quality);
      
      if (currentIndex < sessionQuestions.length - 1) {
        const nextIndex = currentIndex + 1;
        setCurrentIndex(nextIndex);
        setCurrentQuestion(sessionQuestions[nextIndex]);
        setShowAnswer(false);
      } else {
        setCurrentQuestion(null);
        setSessionQuestions([]);
        setCurrentIndex(0);
        await loadQuestions();
      }
    } catch (error) {
      console.error('Failed to submit answer:', error);
    }
  };

  const handleQuestionClick = (question) => {
    setCurrentQuestion(question);
    setShowAnswer(false);
    setSessionQuestions([question]);
    setCurrentIndex(0);
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'new': return 'bg-blue-500/20 text-blue-500';
      case 'learning': return 'bg-yellow-500/20 text-yellow-500';
      case 'reviewing': return 'bg-purple-500/20 text-purple-500';
      case 'mastered': return 'bg-green-500/20 text-green-500';
      default: return 'bg-gray-500/20 text-gray-500';
    }
  };

  const getStatusLabel = (status) => {
    switch(status) {
      case 'new': return 'Новый';
      case 'learning': return 'Изучаю';
      case 'reviewing': return 'Повторяю';
      case 'mastered': return 'Освоил';
      default: return status;
    }
  };

  const indexOfLastQuestion = currentPage * questionsPerPage;
  const indexOfFirstQuestion = indexOfLastQuestion - questionsPerPage;
  const currentQuestions = questions.slice(indexOfFirstQuestion, indexOfLastQuestion);
  const totalPages = Math.ceil(questions.length / questionsPerPage);

  // Экран активной сессии
  if (currentQuestion && sessionQuestions.length > 1) {
    const progressPercent = ((currentIndex + 1) / sessionQuestions.length) * 100;
    
    return (
      <div className="p-4 max-w-2xl mx-auto">
        <button
          onClick={() => {
            setCurrentQuestion(null);
            setSessionQuestions([]);
            setCurrentIndex(0);
          }}
          className={`mb-4 ${textSecondary} hover:${textColor} transition`}
        >
          ← Выйти
        </button>

        <div className="mb-4">
          <div className="flex justify-between items-center mb-2">
            <span className={`text-sm ${textSecondary}`}>
              Вопрос {currentIndex + 1} из {sessionQuestions.length}
            </span>
            <span className={`text-sm ${textSecondary}`}>
              {Math.round(progressPercent)}%
            </span>
          </div>
          <div className={`h-2 rounded-full ${darkMode ? 'bg-gray-700' : 'bg-gray-200'}`}>
            <div 
              className="h-full bg-blue-500 rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        <div className={`${cardBg} p-8 rounded-lg border ${borderColor} min-h-[400px] flex flex-col`}>
          <div className="flex justify-between items-start mb-6">
            <span className={`text-sm px-3 py-1 rounded-full ${getStatusColor(currentQuestion.status)}`}>
              {getStatusLabel(currentQuestion.status)}
            </span>
            <div className="flex gap-2">
              {currentQuestion.tags?.map(tag => (
                <span key={tag} className={`text-xs px-2 py-1 rounded ${darkMode ? 'bg-gray-700' : 'bg-gray-100'} ${textSecondary}`}>
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="flex-1 flex flex-col justify-center">
            <h2 className={`text-2xl font-bold mb-6 ${textColor} text-center`}>
              {currentQuestion.question}
            </h2>

            {showAnswer && (
              <div className={`p-6 rounded-lg ${darkMode ? 'bg-gray-700/50' : 'bg-gray-50'} mb-6`}>
                <p className={`text-lg ${textColor} leading-relaxed whitespace-pre-wrap`}>
                  {currentQuestion.answer}
                </p>
              </div>
            )}
          </div>

          {!showAnswer ? (
            <button
              onClick={() => setShowAnswer(true)}
              className="w-full py-4 bg-blue-500 text-white rounded-lg text-lg font-semibold hover:bg-blue-600 transition"
            >
              Показать ответ
            </button>
          ) : (
            <div className="space-y-3">
              <p className={`text-sm text-center mb-2 ${textSecondary}`}>
                Насколько хорошо вы знали ответ?
              </p>
              <div className="grid grid-cols-4 gap-2">
                <button
                  onClick={() => handleAnswer(0)}
                  className="py-3 rounded-lg bg-red-500/20 text-red-500 hover:bg-red-500/30 transition"
                >
                  <div className="font-semibold">Снова</div>
                  <div className="text-xs mt-1">&lt;1м</div>
                </button>
                <button
                  onClick={() => handleAnswer(2)}
                  className="py-3 rounded-lg bg-orange-500/20 text-orange-500 hover:bg-orange-500/30 transition"
                >
                  <div className="font-semibold">Сложно</div>
                  <div className="text-xs mt-1">&lt;6м</div>
                </button>
                <button
                  onClick={() => handleAnswer(3)}
                  className="py-3 rounded-lg bg-green-500/20 text-green-500 hover:bg-green-500/30 transition"
                >
                  <div className="font-semibold">Хорошо</div>
                  <div className="text-xs mt-1">&lt;10м</div>
                </button>
                <button
                  onClick={() => handleAnswer(5)}
                  className="py-3 rounded-lg bg-blue-500/20 text-blue-500 hover:bg-blue-500/30 transition"
                >
                  <div className="font-semibold">Легко</div>
                  <div className="text-xs mt-1">4д</div>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Просмотр отдельного вопроса
  if (currentQuestion && sessionQuestions.length === 1) {
    return (
      <div className="p-4 max-w-2xl mx-auto">
        <button
          onClick={() => {
            setCurrentQuestion(null);
            setSessionQuestions([]);
          }}
          className={`mb-4 ${textSecondary} hover:${textColor} transition`}
        >
          ← Назад к списку
        </button>

        <div className={`${cardBg} p-8 rounded-lg border ${borderColor}`}>
          <div className="flex justify-between items-start mb-6">
            <span className={`text-sm px-3 py-1 rounded-full ${getStatusColor(currentQuestion.status)}`}>
              {getStatusLabel(currentQuestion.status)}
            </span>
            <div className="flex gap-2">
              {currentQuestion.tags?.map(tag => (
                <span key={tag} className={`text-xs px-2 py-1 rounded ${darkMode ? 'bg-gray-700' : 'bg-gray-100'} ${textSecondary}`}>
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <h2 className={`text-2xl font-bold mb-6 ${textColor}`}>
            {currentQuestion.question}
          </h2>

          {!showAnswer ? (
            <button
              onClick={() => setShowAnswer(true)}
              className="w-full py-4 bg-blue-500 text-white rounded-lg text-lg font-semibold hover:bg-blue-600 transition"
            >
              Показать ответ
            </button>
          ) : (
            <div className={`p-6 rounded-lg ${darkMode ? 'bg-gray-700/50' : 'bg-gray-50'}`}>
              <p className={`text-lg ${textColor} leading-relaxed whitespace-pre-wrap`}>
                {currentQuestion.answer}
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Главный экран
  return (
    <div className="p-4">
      <h2 className={`text-2xl font-bold mb-4 ${textColor}`}>Вопросы</h2>

      {/* Статистика - горизонтально */}
      <div className="grid grid-cols-3 gap-2 mb-4">
  <div className={`${cardBg} px-3 py-2 rounded-lg border ${borderColor} text-center`}>
    <div className="flex items-center justify-center gap-1 mb-1">
      <Brain className="w-4 h-4 text-blue-500 flex-shrink-0" />
      <p className={`text-xl font-bold ${textColor}`}>{stats.new + stats.due}</p>
    </div>
    <span className={`text-xs ${textSecondary}`}>К изучению</span>
  </div>
  
  <div className={`${cardBg} px-3 py-2 rounded-lg border ${borderColor} text-center`}>
    <div className="flex items-center justify-center gap-1 mb-1">
      <TrendingUp className="w-4 h-4 text-yellow-500 flex-shrink-0" />
      <p className={`text-xl font-bold ${textColor}`}>{stats.learning + stats.reviewing}</p>
    </div>
    <span className={`text-xs ${textSecondary}`}>В процессе</span>
  </div>

  <div className={`${cardBg} px-3 py-2 rounded-lg border ${borderColor} text-center`}>
    <div className="flex items-center justify-center gap-1 mb-1">
      <Trophy className="w-4 h-4 text-green-500 flex-shrink-0" />
      <p className={`text-xl font-bold ${textColor}`}>{stats.mastered}</p>
    </div>
    <span className={`text-xs ${textSecondary}`}>Освоено</span>
  </div>
</div>

      {/* Кнопка начать изучение */}
      {questions.length > 0 && (
        <button
          onClick={startStudySession}
          className="w-full mb-4 py-4 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg text-lg font-semibold hover:from-blue-600 hover:to-purple-600 transition flex items-center justify-center gap-2"
        >
          <Brain className="w-6 h-6" />
          Изучить {Math.min(10, questions.length)} {Math.min(10, questions.length) === 1 ? 'вопрос' : questions.length < 5 ? 'вопроса' : 'вопросов'}
        </button>
      )}

      {/* Фильтр по тегам */}
      {availableTags.length > 0 && (
        <div className="mb-4">
          <h3 className={`text-sm font-semibold mb-2 ${textColor}`}>Выберите темы:</h3>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {availableTags.map(tag => (
              <button
                key={tag}
                onClick={() => toggleTag(tag)}
                className={`px-3 py-1 rounded-full text-sm whitespace-nowrap transition ${
                  selectedTags.includes(tag)
                    ? 'bg-blue-500 text-white'
                    : `${cardBg} ${textSecondary} border ${borderColor}`
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Список всех вопросов */}
      <div className="mb-4">
        <h3 className={`text-sm font-semibold mb-3 ${textSecondary}`}>
          {selectedTags.length > 0 ? `Вопросы по выбранным темам (${questions.length})` : `Все вопросы (${questions.length})`}
        </h3>
        
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <Loader className="w-8 h-8 animate-spin text-blue-500" />
          </div>
        ) : currentQuestions.length === 0 ? (
          <div className={`${cardBg} p-8 rounded-lg border ${borderColor} text-center`}>
            <p className={`${textSecondary}`}>
              {selectedTags.length > 0 
                ? 'Нет вопросов для выбранных тем' 
                : 'У вас пока нет назначенных тем. Обратитесь к ментору.'}
            </p>
          </div>
        ) : (
          <>
            <div className="space-y-2">
              {currentQuestions.map(question => (
                <div
                  key={question.id}
                  className={`${cardBg} p-4 rounded-lg border ${borderColor} cursor-pointer hover:shadow-lg transition`}
                  onClick={() => handleQuestionClick(question)}
                >
                  <div className="flex justify-between items-start mb-2">
                    <h3 className={`font-medium ${textColor} flex-1 pr-2`}>
                      {question.question}
                    </h3>
                    <ChevronRight className={`w-5 h-5 ${textSecondary} flex-shrink-0`} />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex gap-2">
                      {question.tags?.slice(0, 2).map(tag => (
                        <span key={tag} className={`text-xs px-2 py-1 rounded ${darkMode ? 'bg-gray-700' : 'bg-gray-100'} ${textSecondary}`}>
                          {tag}
                        </span>
                      ))}
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(question.status)}`}>
                      {getStatusLabel(question.status)} {question.repetitions > 0 && `(${question.repetitions})`}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Пагинация */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 mt-4">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className={`p-2 rounded-lg ${currentPage === 1 ? 'opacity-50 cursor-not-allowed' : 'hover:bg-blue-500/10'} ${textSecondary}`}
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                
                {[...Array(totalPages)].map((_, i) => (
                  <button
                    key={i + 1}
                    onClick={() => setCurrentPage(i + 1)}
                    className={`px-3 py-1 rounded-lg transition ${
                      currentPage === i + 1
                        ? 'bg-blue-500 text-white'
                        : `${cardBg} ${textSecondary} hover:bg-blue-500/10`
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
                
                <button
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  className={`p-2 rounded-lg ${currentPage === totalPages ? 'opacity-50 cursor-not-allowed' : 'hover:bg-blue-500/10'} ${textSecondary}`}
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default QuestionsTab;

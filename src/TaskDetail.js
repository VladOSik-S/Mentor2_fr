import React, { useState } from 'react';
import { Clock, Youtube, FileText, MessageCircle, Check } from 'lucide-react';
import MarkdownRenderer from './MarkdownRenderer';
import { api } from './api';

const getTaskIcon = (type) => {
  switch(type) {
    case 'youtube': return <Youtube className="w-4 h-4" />;
    case 'article': return <FileText className="w-4 h-4" />;
    case 'telegram': return <MessageCircle className="w-4 h-4" />;
    default: return <FileText className="w-4 h-4" />;
  }
};

const TaskDetail = ({
  darkMode,
  cardBg,
  textColor,
  textSecondary,
  borderColor,
  selectedTask,
  onBack,
  toggleTaskComplete,
  handleInternalLinkClick,
  taskSolutions,
  setTaskSolutions
}) => {
  const [newSolution, setNewSolution] = useState('');
  const [isAnimating, setIsAnimating] = useState(false);

  const handleCompleteClick = () => {
    setIsAnimating(true);
    toggleTaskComplete(selectedTask.id, selectedTask.completed);
    setTimeout(() => setIsAnimating(false), 600);
  };

  return (
    <div className="p-4">
      <button
        onClick={onBack}
        className={`mb-4 ${textSecondary} hover:${textColor} transition`}
      >
        ← Назад
      </button>
      <div className={`${cardBg} p-6 rounded-lg border ${borderColor} relative overflow-hidden`}>
        {isAnimating && selectedTask.completed && (
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute inset-0 bg-green-500/20 animate-pulse"></div>
          </div>
        )}
        
        <div className="flex items-start gap-4 mb-4">
          <div className="p-3 rounded-lg bg-blue-500 text-white">
            {getTaskIcon(selectedTask.type)}
          </div>
          <div className="flex-1">
            <h2 className={`text-2xl font-bold mb-2 ${textColor}`}>
              {selectedTask.name}
            </h2>
            <div className="flex items-center gap-2">
              <Clock className={`w-4 h-4 ${textSecondary}`} />
              <span className={textSecondary}>{selectedTask.time_formatted}</span>
            </div>
          </div>
        </div>

        {selectedTask.content ? (
          <div className="mb-6">
            <MarkdownRenderer 
              content={selectedTask.content} 
              darkMode={darkMode}
              onInternalLinkClick={handleInternalLinkClick}
            />
          </div>
        ) : (
          <p className={`mb-6 ${textColor}`}>{selectedTask.description}</p>
        )}

        <button
          onClick={handleCompleteClick}
          className={`w-full py-3 px-6 rounded-lg font-semibold transition-all duration-300 transform hover:scale-105 active:scale-95 flex items-center justify-center gap-2 ${
            selectedTask.completed
              ? 'bg-green-500 hover:bg-green-600 text-white shadow-lg shadow-green-500/50'
              : 'bg-blue-500 hover:bg-blue-600 text-white shadow-lg shadow-blue-500/50'
          }`}
        >
          <Check className="w-5 h-5" />
          <span>{selectedTask.completed ? 'Выполнено ✓' : 'Отметить выполненной'}</span>
        </button>

        {selectedTask.type === 'task' && (
          <div className="mt-6 border-t pt-6">
            <h3 className="font-semibold mb-3">Мои решения</h3>
            <textarea
              value={newSolution}
              onChange={(e) => setNewSolution(e.target.value)}
              placeholder="Напишите ваше решение..."
              className={`w-full p-3 rounded-lg border ${borderColor} ${cardBg} mb-3`}
              rows={5}
            />
            <button
              onClick={async () => {
                await api.submitTaskSolution(selectedTask.id, newSolution);
                setNewSolution('');
                const data = await api.getTaskSolutions(selectedTask.id);
                setTaskSolutions(data.solutions);
              }}
              className="w-full bg-blue-500 text-white py-2 rounded-lg mb-4"
            >
              Отправить решение
            </button>
            
            <div className="space-y-3">
              {taskSolutions.map(sol => (
                <div key={sol.id} className={`p-3 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                  <div className="flex justify-between mb-2">
                    <span className={`text-sm ${textSecondary}`}>
                      {new Date(sol.created_at).toLocaleDateString()}
                    </span>
                    <span className={`text-sm px-2 py-1 rounded ${
                      sol.status === 'approved' ? 'bg-green-500/20 text-green-500' :
                      sol.status === 'rejected' ? 'bg-red-500/20 text-red-500' :
                      'bg-yellow-500/20 text-yellow-500'
                    }`}>
                      {sol.status === 'approved' ? '✓ Принято' : 
                       sol.status === 'rejected' ? '✗ Отклонено' : '⏳ На проверке'}
                    </span>
                  </div>
                  <p className="text-sm">{sol.content}</p>
                  {sol.comment && (
                    <p className={`text-sm mt-2 ${textSecondary}`}>Комментарий: {sol.comment}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TaskDetail;

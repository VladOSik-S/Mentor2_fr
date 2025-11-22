import React from 'react';
import { ChevronDown, ChevronUp, CheckSquare, Loader, Youtube, FileText, MessageCircle } from 'lucide-react';

const getTaskIcon = (type) => {
  switch(type) {
    case 'youtube': return <Youtube className="w-4 h-4" />;
    case 'article': return <FileText className="w-4 h-4" />;
    case 'telegram': return <MessageCircle className="w-4 h-4" />;
    default: return <FileText className="w-4 h-4" />;
  }
};

const TasksTab = ({
  darkMode,
  cardBg,
  textColor,
  textSecondary,
  borderColor,
  loading,
  sprints,
  expandedSprints,
  toggleSprintExpand,
  sprintTasks,
  handleTaskClick
}) => {
  return (
    <div className="p-4">
      <h2 className={`text-2xl font-bold mb-4 ${textColor}`}>Мои спринты</h2>
      {loading ? (
        <div className="flex justify-center items-center py-12">
          <Loader className="w-8 h-8 animate-spin text-blue-500" />
        </div>
      ) : (
        <div className="space-y-3">
          {sprints.map(sprint => (
            <div key={sprint.id} className={`${cardBg} rounded-lg border ${borderColor} overflow-hidden`}>
              <div
                onClick={() => toggleSprintExpand(sprint.id)}
                className="p-4 cursor-pointer"
              >
                <div className="flex justify-between items-center mb-2">
                  <h3 className={`font-semibold ${textColor}`}>{sprint.name}</h3>
                  {expandedSprints.includes(sprint.id) ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                </div>
                <div className="flex items-center gap-2">
                  <div className={`flex-1 h-2 rounded-full ${darkMode ? 'bg-gray-700' : 'bg-gray-200'} overflow-hidden`}>
                    <div
                      className="h-full bg-gradient-to-r from-blue-500 to-blue-600 transition-all"
                      style={{ width: `${sprint.progress}%` }}
                    />
                  </div>
                  <span className={`text-sm ${textSecondary}`}>{sprint.progress}%</span>
                </div>
              </div>

              {expandedSprints.includes(sprint.id) && (
                <div className={`border-t ${borderColor} p-4 space-y-2`}>
                  {sprintTasks[sprint.id]?.map(task => (
                    <div
                      key={task.id}
                      onClick={() => handleTaskClick(task)}
                      className={`flex items-center gap-3 p-3 rounded-lg ${darkMode ? 'bg-gray-700/50' : 'bg-gray-50'} cursor-pointer hover:shadow transition`}
                    >
                      <div className={`p-2 rounded ${task.completed ? 'bg-green-500' : 'bg-blue-500'} text-white`}>
                        {getTaskIcon(task.type)}
                      </div>
                      <div className="flex-1">
                        <h4 className={`font-medium ${textColor}`}>{task.name}</h4>
                        <p className={`text-sm ${textSecondary}`}>{task.time_formatted}</p>
                      </div>
                      {task.completed && <CheckSquare className="w-5 h-5 text-green-500" />}
                    </div>
                  )) || (
                    <div className="flex justify-center py-4">
                      <Loader className="w-6 h-6 animate-spin text-blue-500" />
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TasksTab;

import React from 'react';
import { BookOpen, CheckSquare, Brain, User } from 'lucide-react';

const NavigationBar = ({ 
  activeTab, 
  onTabChange, 
  cardBg, 
  borderColor, 
  textSecondary 
}) => {
  return (
    <div className={`fixed bottom-0 left-0 right-0 ${cardBg} border-t ${borderColor} px-2 py-3`}>
      <div className="flex justify-around items-center max-w-md mx-auto">
        <button
          onClick={() => onTabChange('theory')}
          className={`flex flex-col items-center gap-1 transition ${activeTab === 'theory' ? 'text-blue-500' : textSecondary}`}
        >
          <BookOpen className="w-6 h-6" />
          <span className="text-xs">Теория</span>
        </button>
        
        <button
          onClick={() => onTabChange('questions')}
          className={`flex flex-col items-center gap-1 transition ${activeTab === 'questions' ? 'text-blue-500' : textSecondary}`}
        >
          <Brain className="w-6 h-6" />
          <span className="text-xs">Вопросы</span>
        </button>
        
        <button
          onClick={() => onTabChange('tasks')}
          className={`flex flex-col items-center gap-1 transition ${activeTab === 'tasks' ? 'text-blue-500' : textSecondary}`}
        >
          <CheckSquare className="w-6 h-6" />
          <span className="text-xs">Задачи</span>
        </button>

        {/* <button */}
        {/*   onClick={() => onTabChange('work')} */}
        {/*   className={`flex flex-col items-center gap-1 transition ${activeTab === 'work' ? 'text-blue-500' : textSecondary}`} */}
        {/* > */}
        {/*   <CheckSquare className="w-6 h-6" /> */}
        {/*   <span className="text-xs">Поиск</span> */}
        {/* </button> */}
        
        <button
          onClick={() => onTabChange('account')}
          className={`flex flex-col items-center gap-1 transition ${activeTab === 'account' ? 'text-blue-500' : textSecondary}`}
        >
          <User className="w-6 h-6" />
          <span className="text-xs">Аккаунт</span>
        </button>
      </div>
    </div>
  );
};

export default NavigationBar;

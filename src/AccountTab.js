import React from 'react';
import { Clock, CheckSquare, Trophy, Settings, Moon, Sun, Loader } from 'lucide-react';

const AccountTab = ({
  darkMode,
  cardBg,
  textColor,
  textSecondary,
  borderColor,
  isGuest,
  loading,
  user,
  stats,
  achievements,
  showSettings,
  setShowSettings,
  handleThemeToggle
}) => {
  if (showSettings) {
    return (
      <div className="p-4">
        <button
          onClick={() => setShowSettings(false)}
          className={`mb-4 ${textSecondary} hover:${textColor} transition`}
        >
          ← Назад
        </button>
        <div className={`${cardBg} p-6 rounded-lg border ${borderColor}`}>
          <h2 className={`text-2xl font-bold mb-4 ${textColor}`}>Настройки</h2>
          <div className={`flex items-center justify-between p-4 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
            <div className="flex items-center gap-3">
              {darkMode ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
              <span className={textColor}>Тёмная тема</span>
            </div>
            <button
              onClick={handleThemeToggle}
              className={`w-14 h-7 rounded-full transition ${darkMode ? 'bg-blue-500' : 'bg-gray-300'} relative`}
            >
              <div className={`w-5 h-5 bg-white rounded-full absolute top-1 transition-transform ${darkMode ? 'translate-x-8' : 'translate-x-1'}`} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4">
      {isGuest && (
        <div className="mb-4 p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
          <p className={`text-sm ${textSecondary} text-center`}>
            Гостевой доступ • Для полного доступа{' '}
            <button 
              onClick={() => window.open('https://t.me/artromone', '_blank')}
              className="text-blue-500 underline"
            >
              запишитесь на менторство
            </button>
          </p>
        </div>
      )}
      
      {loading ? (
        <div className="flex justify-center items-center py-12">
          <Loader className="w-8 h-8 animate-spin text-blue-500" />
        </div>
      ) : (
        <>
          <div className={`${cardBg} p-6 rounded-lg border ${borderColor} mb-4 text-center`}>
            <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full mx-auto mb-3 flex items-center justify-center text-white text-3xl font-bold">
              {user?.name?.charAt(0) || 'U'}
            </div>
            <h2 className={`text-xl font-bold ${textColor}`}>{user?.name || 'Пользователь'}</h2>
            <p className={`${textSecondary}`}>{user?.status || 'Student'}</p>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className={`${cardBg} p-4 rounded-lg border ${borderColor}`}>
              <div className="flex items-center gap-2 mb-1">
                <Clock className="w-5 h-5 text-blue-500" />
                <span className={`text-sm ${textSecondary}`}>Время обучения</span>
              </div>
              <p className={`text-2xl font-bold ${textColor}`}>{stats?.total_time_formatted || '0ч 0м'}</p>
            </div>
            <div className={`${cardBg} p-4 rounded-lg border ${borderColor}`}>
              <div className="flex items-center gap-2 mb-1">
                <CheckSquare className="w-5 h-5 text-green-500" />
                <span className={`text-sm ${textSecondary}`}>Задачи</span>
              </div>
              <p className={`text-2xl font-bold ${textColor}`}>{stats?.tasks_completed || 0}</p>
            </div>
          </div>

          {/* <div className={`${cardBg} p-4 rounded-lg border ${borderColor} mb-4`}> */}
          {/*   <div className="flex items-center gap-2 mb-2"> */}
          {/*     <Trophy className="w-5 h-5 text-yellow-500" /> */}
          {/*     <h3 className={`font-semibold ${textColor}`}>Достижения</h3> */}
          {/*   </div> */}
          {/*   <div className="grid grid-cols-4 gap-3"> */}
          {/*     {achievements.map(achievement => ( */}
          {/*       <div key={achievement.id} className={`text-center ${achievement.unlocked ? '' : 'opacity-40'}`}> */}
          {/*         <div className="text-3xl mb-1">{achievement.icon}</div> */}
          {/*         <p className={`text-xs ${textSecondary}`}>{achievement.name}</p> */}
          {/*       </div> */}
          {/*     ))} */}
          {/*   </div> */}
          {/* </div> */}

          <button
            onClick={() => setShowSettings(true)}
            className={`w-full ${cardBg} p-4 rounded-lg border ${borderColor} flex items-center justify-between hover:shadow transition`}
          >
            <div className="flex items-center gap-2">
              <Settings className="w-5 h-5" />
              <span className={textColor}>Настройки</span>
            </div>
          </button>
        </>
      )}
    </div>
  );
};

export default AccountTab;

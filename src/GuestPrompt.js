import React from 'react';

const GuestPrompt = ({ darkMode, cardBg, textColor, textSecondary, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className={`${cardBg} p-6 rounded-lg max-w-md`}>
        <h3 className={`text-xl font-bold mb-3 ${textColor}`}>
          Доступ ограничен
        </h3>
        <p className={`mb-4 ${textSecondary}`}>
          Вы просмотрели доступные материалы. Для получения полного доступа запишитесь на менторство.
        </p>
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className={`flex-1 py-2 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-200'}`}
          >
            Позже
          </button>
          <button
            onClick={() => window.open('https://t.me/artromone', '_blank')}
            className="flex-1 py-2 rounded-lg bg-blue-500 text-white"
          >
            Записаться
          </button>
        </div>
      </div>
    </div>
  );
};

export default GuestPrompt;

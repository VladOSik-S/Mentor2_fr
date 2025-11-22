import React from 'react';
import { Search, Star, Loader } from 'lucide-react';

const TheoryTab = ({
  darkMode,
  cardBg,
  textColor,
  textSecondary,
  borderColor,
  searchQuery,
  setSearchQuery,
  availableTags,
  noteFilters,
  toggleTag,
  setNoteFilters,
  loading,
  notes,
  handleNoteClick
}) => {
  return (
    <div className="p-4">
      <div className="mb-4">
        <div className={`relative mb-4 ${cardBg} rounded-lg border ${borderColor}`}>
          <Search className={`absolute left-3 top-3 w-5 h-5 ${textSecondary}`} />
          <input
            type="text"
            placeholder="Поиск заметок..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`w-full pl-10 pr-4 py-3 ${cardBg} ${textColor} rounded-lg border-0 focus:outline-none`}
          />
        </div>

        <div className="flex gap-2 mb-3 overflow-x-auto pb-2">
          {availableTags.map(tag => (
            <button
              key={tag}
              onClick={() => toggleTag(tag)}
              className={`px-3 py-1 rounded-full text-sm whitespace-nowrap transition ${
                noteFilters.tags.includes(tag)
                  ? 'bg-blue-500 text-white'
                  : `${cardBg} ${textSecondary} border ${borderColor}`
              }`}
            >
              {tag}
            </button>
          ))}
        </div>

        <div className="flex gap-2 mb-4">
          {['all', 'unread', 'favorites'].map(view => (
            <button
              key={view}
              onClick={() => setNoteFilters(prev => ({ ...prev, view }))}
              className={`flex-1 py-2 rounded-lg text-sm transition ${
                noteFilters.view === view
                  ? 'bg-blue-500 text-white'
                  : `${cardBg} ${textSecondary} border ${borderColor}`
              }`}
            >
              {view === 'all' ? 'Все' : view === 'unread' ? 'Не читал' : 'Избранные'}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-12">
          <Loader className="w-8 h-8 animate-spin text-blue-500" />
        </div>
      ) : (
        <div className="space-y-3">
          {notes.map(note => (
            <div
              key={note.id}
              onClick={() => handleNoteClick(note)}
              className={`${cardBg} p-4 rounded-lg border ${borderColor} cursor-pointer transition hover:shadow-lg`}
            >
              <div className="flex justify-between items-start mb-2">
                <h3 className={`font-semibold ${textColor}`}>{note.title}</h3>
                {note.favorite && <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />}
              </div>
              <div className="flex flex-wrap gap-1 mb-2">
                {note.tags?.map(tag => (
                  <span key={tag} className={`text-xs px-2 py-1 rounded ${darkMode ? 'bg-gray-700' : 'bg-gray-100'} ${textSecondary}`}>
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TheoryTab;

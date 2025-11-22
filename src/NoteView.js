import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Star, Loader } from 'lucide-react';
import MarkdownRenderer from './MarkdownRenderer';
import { api, API_BASE_URL_EXPORT } from './api';
import { fetchWithAuth } from './api';

const NoteView = ({ darkMode, onBack }) => {
  const { identifier } = useParams();
  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    loadNote();
  }, [identifier]);
  
  useEffect(() => {
    const handleCopy = (e) => {
      e.preventDefault();
      return false;
    };
    
    const handleCut = (e) => {
      e.preventDefault();
      return false;
    };
    
    const handleContextMenu = (e) => {
      e.preventDefault();
      return false;
    };
    
    const handleDrag = (e) => {
      e.preventDefault();
      return false;
    };
    
    const contentDiv = document.querySelector('[data-protected-content]');
    if (contentDiv) {
      contentDiv.addEventListener('copy', handleCopy);
      contentDiv.addEventListener('cut', handleCut);
      contentDiv.addEventListener('contextmenu', handleContextMenu);
      contentDiv.addEventListener('dragstart', handleDrag);
      
      return () => {
        contentDiv.removeEventListener('copy', handleCopy);
        contentDiv.removeEventListener('cut', handleCut);
        contentDiv.removeEventListener('contextmenu', handleContextMenu);
        contentDiv.removeEventListener('dragstart', handleDrag);
      };
    }
  }, [note]);
  
  const loadNote = async () => {
    try {
      setLoading(true);
      const endpoint = `${API_BASE_URL_EXPORT}/notes/${encodeURIComponent(identifier)}`;
      const fullNote = await fetchWithAuth(endpoint);
      setNote(fullNote);
      
      if (!fullNote.read) {
        await api.markNoteRead(fullNote.id);
      }
    } catch (error) {
      console.error('Failed to load note:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const toggleNoteFavorite = async (noteId, isFavorite) => {
    try {
      if (isFavorite) {
        await api.unfavoriteNote(noteId);
      } else {
        await api.favoriteNote(noteId);
      }
      setNote(prev => ({ ...prev, favorite: !isFavorite }));
    } catch (error) {
      console.error('Failed to toggle favorite:', error);
    }
  };
  
  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <Loader className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }
  
  if (!note) {
    return <div className="p-4">Заметка не найдена</div>;
  }
  
  const cardBg = darkMode ? 'bg-gray-800' : 'bg-white';
  const textColor = darkMode ? 'text-white' : 'text-gray-900';
  const textSecondary = darkMode ? 'text-gray-400' : 'text-gray-600';
  const borderColor = darkMode ? 'border-gray-700' : 'border-gray-200';
  
  return (
    <div className="p-4">
      <button
        onClick={onBack}
        className={`mb-4 ${textSecondary} hover:${textColor} transition`}
      >
        ← Назад
      </button>
      <div 
        className={`${cardBg} p-6 rounded-lg border ${borderColor} select-none`}
        data-protected-content
        onContextMenu={(e) => e.preventDefault()}
        onCopy={(e) => e.preventDefault()}
        onCut={(e) => e.preventDefault()}
        onDrag={(e) => e.preventDefault()}
      >
        <div className="flex justify-between items-start mb-4">
          <h2 className={`text-2xl font-bold ${textColor}`}>{note.title}</h2>
          <Star 
            onClick={() => toggleNoteFavorite(note.id, note.favorite)}
            className={`w-6 h-6 cursor-pointer transition ${note.favorite ? 'text-yellow-500 fill-yellow-500' : textSecondary}`} 
          />
        </div>
        <div className="flex gap-2 mb-4">
          {note.tags?.map(tag => (
            <span key={tag} className={`px-3 py-1 rounded-full text-sm ${darkMode ? 'bg-gray-700' : 'bg-gray-100'} ${textSecondary}`}>
              {tag}
            </span>
          ))}
        </div>
        <MarkdownRenderer 
          content={note.content}
          darkMode={darkMode}
          onInternalLinkClick={(linkText) => {
            window.history.pushState({}, '', `/note/${encodeURIComponent(linkText)}`);
            loadNote();
          }}
        />
      </div>
    </div>
  );
};

export default NoteView;

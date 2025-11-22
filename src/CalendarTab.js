import React, { useState, useEffect } from 'react';
import { Calendar, Clock, MapPin, Plus, X, Edit2, Trash2, ChevronLeft, ChevronRight, Eye, EyeOff } from 'lucide-react';
import { api } from './api';

const CalendarTab = ({ darkMode, cardBg, textColor, textSecondary, borderColor }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [showEventModal, setShowEventModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('month'); // month, week, day
  const [filterType, setFilterType] = useState('all');

  const eventTypes = [
    { value: 'all', label: 'Все события', color: 'gray' },
    { value: 'lesson', label: 'Урок', color: 'blue' },
    { value: 'meeting', label: 'Встреча', color: 'green' },
    { value: 'deadline', label: 'Дедлайн', color: 'red' },
    { value: 'holiday', label: 'Выходной', color: 'purple' },
    { value: 'personal', label: 'Личное', color: 'yellow' },
  ];

  const eventTypeColors = {
    lesson: 'bg-blue-500',
    meeting: 'bg-green-500',
    deadline: 'bg-red-500',
    holiday: 'bg-purple-500',
    personal: 'bg-yellow-500',
    general: 'bg-gray-500',
  };

  useEffect(() => {
    loadEvents();
  }, [currentDate, filterType]);

  const loadEvents = async () => {
    try {
      setLoading(true);
      const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
      const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
      
      const params = {
        start: startOfMonth.toISOString(),
        end: endOfMonth.toISOString(),
      };
      
      if (filterType !== 'all') {
        params.type = filterType;
      }

      const data = await api.calendar.getEvents(params);
      setEvents(data.events || []);
    } catch (error) {
      console.error('Failed to load events:', error);
    } finally {
      setLoading(false);
    }
  };

  const getDaysInMonth = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    
    // Предыдущий месяц
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
      days.push({
        day: prevMonthLastDay - i,
        isCurrentMonth: false,
        date: new Date(year, month - 1, prevMonthLastDay - i),
      });
    }

    // Текущий месяц
    for (let day = 1; day <= daysInMonth; day++) {
      days.push({
        day,
        isCurrentMonth: true,
        date: new Date(year, month, day),
      });
    }

    // Следующий месяц
    const remainingDays = 42 - days.length; // 6 недель
    for (let day = 1; day <= remainingDays; day++) {
      days.push({
        day,
        isCurrentMonth: false,
        date: new Date(year, month + 1, day),
      });
    }

    return days;
  };

  const getEventsForDate = (date) => {
    return events.filter(event => {
      const eventDate = new Date(event.start_time);
      return eventDate.toDateString() === date.toDateString();
    });
  };

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
  };

  const handleDateClick = (date) => {
    setSelectedDate(date);
  };

  const handleCreateEvent = () => {
    setEditingEvent({
      title: '',
      description: '',
      location: '',
      start_time: selectedDate || new Date(),
      end_time: selectedDate || new Date(),
      all_day: false,
      is_recurring: false,
      recurrence_rule: 'DAILY',
      recurrence_interval: 1,
      recurrence_days: [],
      color: '#3B82F6',
    });
    setShowEventModal(true);
  };

  const handleEditEvent = (event) => {
    setEditingEvent({
      ...event,
      start_time: new Date(event.start_time),
      end_time: new Date(event.end_time),
    });
    setShowEventModal(true);
  };

  const handleDeleteEvent = async (eventId, isPersonal) => {
    if (!confirm('Удалить это событие?')) return;
    
    try {
      if (isPersonal) {
        await api.calendar.deletePersonalEvent(eventId);
      }
      loadEvents();
    } catch (error) {
      console.error('Failed to delete event:', error);
    }
  };

  const handleHideEvent = async (eventId) => {
    try {
      await api.calendar.hideEvent(eventId);
      loadEvents();
    } catch (error) {
      console.error('Failed to hide event:', error);
    }
  };

  const handleSaveEvent = async (e) => {
    e.preventDefault();
    
    try {
      if (editingEvent.id && editingEvent.is_personal) {
        await api.calendar.updatePersonalEvent(editingEvent.id, editingEvent);
      } else if (!editingEvent.id) {
        await api.calendar.createPersonalEvent(editingEvent);
      }
      
      setShowEventModal(false);
      setEditingEvent(null);
      loadEvents();
    } catch (error) {
      console.error('Failed to save event:', error);
      alert('Ошибка при сохранении события');
    }
  };

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
  };

  const monthNames = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
    'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
  const dayNames = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];

  return (
    <div className="p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <button onClick={handlePrevMonth} className={`p-2 rounded ${cardBg} border ${borderColor}`}>
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h2 className={`text-xl font-bold ${textColor}`}>
            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
          </h2>
          <button onClick={handleNextMonth} className={`p-2 rounded ${cardBg} border ${borderColor}`}>
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
        <button
          onClick={handleCreateEvent}
          className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
        >
          <Plus className="w-4 h-4" />
          Создать
        </button>
      </div>

      {/* Filter */}
      <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
        {eventTypes.map(type => (
          <button
            key={type.value}
            onClick={() => setFilterType(type.value)}
            className={`px-3 py-1 rounded-full text-sm whitespace-nowrap transition ${
              filterType === type.value
                ? 'bg-blue-500 text-white'
                : `${cardBg} ${textSecondary} border ${borderColor}`
            }`}
          >
            {type.label}
          </button>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className={`${cardBg} rounded-lg border ${borderColor} p-4 mb-4`}>
        {/* Day headers */}
        <div className="grid grid-cols-7 gap-2 mb-2">
          {dayNames.map(day => (
            <div key={day} className={`text-center text-sm font-semibold ${textSecondary}`}>
              {day}
            </div>
          ))}
        </div>

        {/* Days */}
        <div className="grid grid-cols-7 gap-2">
          {getDaysInMonth().map((dayObj, index) => {
            const dayEvents = getEventsForDate(dayObj.date);
            const isToday = dayObj.date.toDateString() === new Date().toDateString();
            const isSelected = selectedDate && dayObj.date.toDateString() === selectedDate.toDateString();

            return (
              <button
                key={index}
                onClick={() => handleDateClick(dayObj.date)}
                className={`aspect-square p-2 rounded-lg border transition ${
                  !dayObj.isCurrentMonth ? 'opacity-40' : ''
                } ${isToday ? 'border-blue-500 bg-blue-500/10' : borderColor} ${
                  isSelected ? 'bg-blue-500/20' : ''
                } hover:bg-opacity-50`}
              >
                <div className={`text-sm ${textColor}`}>{dayObj.day}</div>
                {dayEvents.length > 0 && (
                  <div className="flex gap-1 mt-1 flex-wrap">
                    {dayEvents.slice(0, 3).map((event, i) => (
                      <div
                        key={i}
                        className={`w-1.5 h-1.5 rounded-full ${eventTypeColors[event.event_type] || 'bg-gray-500'}`}
                      />
                    ))}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Events list for selected date */}
      {selectedDate && (
        <div className={`${cardBg} rounded-lg border ${borderColor} p-4`}>
          <h3 className={`text-lg font-semibold mb-3 ${textColor}`}>
            События на {selectedDate.toLocaleDateString('ru-RU')}
          </h3>
          {getEventsForDate(selectedDate).length === 0 ? (
            <p className={`${textSecondary} text-center py-4`}>Нет событий на эту дату</p>
          ) : (
            <div className="space-y-2">
              {getEventsForDate(selectedDate).map(event => (
                <div
                  key={`${event.is_personal ? 'p' : 'g'}-${event.id}`}
                  className={`p-3 rounded-lg border ${borderColor} ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <div className={`w-3 h-3 rounded-full ${eventTypeColors[event.event_type] || 'bg-gray-500'}`} />
                        <h4 className={`font-semibold ${textColor}`}>{event.title}</h4>
                      </div>
                      {event.description && (
                        <p className={`${textSecondary} text-sm mb-2`}>{event.description}</p>
                      )}
                      <div className="flex items-center gap-3 text-sm">
                        <div className={`flex items-center gap-1 ${textSecondary}`}>
                          <Clock className="w-4 h-4" />
                          {formatTime(event.start_time)} - {formatTime(event.end_time)}
                        </div>
                        {event.location && (
                          <div className={`flex items-center gap-1 ${textSecondary}`}>
                            <MapPin className="w-4 h-4" />
                            {event.location.startsWith('http') ? (
                              <a
                                href={event.location}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-500 hover:underline"
                              >
                                Ссылка
                              </a>
                            ) : (
                              <span>{event.location}</span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      {event.is_personal && (
                        <>
                          <button
                            onClick={() => handleEditEvent(event)}
                            className={`p-1.5 rounded hover:bg-blue-500/20 transition`}
                          >
                            <Edit2 className="w-4 h-4 text-blue-500" />
                          </button>
                          <button
                            onClick={() => handleDeleteEvent(event.id, true)}
                            className={`p-1.5 rounded hover:bg-red-500/20 transition`}
                          >
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </button>
                        </>
                      )}
                      {!event.is_personal && (
                        <button
                          onClick={() => handleHideEvent(event.id)}
                          className={`p-1.5 rounded hover:bg-gray-500/20 transition`}
                          title="Скрыть событие"
                        >
                          <EyeOff className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Event Modal */}
      {showEventModal && editingEvent && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className={`${cardBg} rounded-lg max-w-lg w-full max-h-[90vh] overflow-y-auto`}>
            <div className={`flex items-center justify-between p-4 border-b ${borderColor}`}>
              <h3 className={`text-lg font-semibold ${textColor}`}>
                {editingEvent.id ? 'Редактировать событие' : 'Новое событие'}
              </h3>
              <button onClick={() => setShowEventModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveEvent} className="p-4 space-y-4">
              <div>
                <label className={`block text-sm font-medium mb-1 ${textColor}`}>Название *</label>
                <input
                  type="text"
                  value={editingEvent.title}
                  onChange={(e) => setEditingEvent({ ...editingEvent, title: e.target.value })}
                  className={`w-full px-3 py-2 rounded border ${borderColor} ${cardBg} ${textColor}`}
                  required
                />
              </div>

              <div>
                <label className={`block text-sm font-medium mb-1 ${textColor}`}>Описание</label>
                <textarea
                  value={editingEvent.description}
                  onChange={(e) => setEditingEvent({ ...editingEvent, description: e.target.value })}
                  className={`w-full px-3 py-2 rounded border ${borderColor} ${cardBg} ${textColor}`}
                  rows="3"
                />
              </div>

              <div>
                <label className={`block text-sm font-medium mb-1 ${textColor}`}>Место/Ссылка</label>
                <input
                  type="text"
                  value={editingEvent.location}
                  onChange={(e) => setEditingEvent({ ...editingEvent, location: e.target.value })}
                  className={`w-full px-3 py-2 rounded border ${borderColor} ${cardBg} ${textColor}`}
                  placeholder="https://... или адрес"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={`block text-sm font-medium mb-1 ${textColor}`}>Начало *</label>
                  <input
                    type="datetime-local"
                    value={editingEvent.start_time instanceof Date ? 
                      editingEvent.start_time.toISOString().slice(0, 16) : ''}
                    onChange={(e) => setEditingEvent({ ...editingEvent, start_time: new Date(e.target.value) })}
                    className={`w-full px-3 py-2 rounded border ${borderColor} ${cardBg} ${textColor}`}
                    required
                  />
                </div>
                <div>
                  <label className={`block text-sm font-medium mb-1 ${textColor}`}>Конец *</label>
                  <input
                    type="datetime-local"
                    value={editingEvent.end_time instanceof Date ? 
                      editingEvent.end_time.toISOString().slice(0, 16) : ''}
                    onChange={(e) => setEditingEvent({ ...editingEvent, end_time: new Date(e.target.value) })}
                    className={`w-full px-3 py-2 rounded border ${borderColor} ${cardBg} ${textColor}`}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editingEvent.all_day}
                    onChange={(e) => setEditingEvent({ ...editingEvent, all_day: e.target.checked })}
                    className="rounded"
                  />
                  <span className={textColor}>Весь день</span>
                </label>
              </div>

              <div>
                <label className={`block text-sm font-medium mb-1 ${textColor}`}>Цвет</label>
                <input
                  type="color"
                  value={editingEvent.color || '#3B82F6'}
                  onChange={(e) => setEditingEvent({ ...editingEvent, color: e.target.value })}
                  className="w-full h-10 rounded"
                />
              </div>

              <div className="flex gap-2 pt-4">
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
                >
                  Сохранить
                </button>
                <button
                  type="button"
                  onClick={() => setShowEventModal(false)}
                  className={`px-4 py-2 border ${borderColor} rounded-lg hover:bg-opacity-50 transition`}
                >
                  Отмена
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CalendarTab;

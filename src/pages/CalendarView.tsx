import React, { useState } from 'react';
import { PlannerStore } from '../store/usePlannerStore';
import { CalendarEvent, RouteId } from '../types';
import { formatLongDate, getTodayISO, MOOD_META } from '../data/seed';
import { TaskStatusPicker, getTaskStatusMeta } from '../components/TaskStatusPicker';

interface CalendarViewProps {
  store: PlannerStore;
  onNavigate: (route: RouteId, date?: string) => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const CalendarView: React.FC<CalendarViewProps> = ({ store, onNavigate }) => {
  const today = getTodayISO();
  const [yInit, mInit] = today.split('-').map(Number);
  const [viewYear, setViewYear] = useState(yInit);
  const [viewMonth, setViewMonth] = useState(mInit - 1); // 0-indexed
  const [selectedDate, setSelectedDate] = useState(today);
  const [eventTitle, setEventTitle] = useState('');
  const [eventTime, setEventTime] = useState('');
  const [eventCat, setEventCat] = useState<CalendarEvent['category']>('Personal');

  const firstDay = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const monthName = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const shiftMonth = (delta: number) => {
    const dt = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(dt.getFullYear());
    setViewMonth(dt.getMonth());
  };

  const dateISO = (day: number) =>
    `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

  const selTasks = store.state.tasks.filter((t) => t.date === selectedDate);
  const selEvents = store.state.events.filter((e) => e.date === selectedDate);
  const selMood = store.state.moods[selectedDate];
  const selJournals = store.state.journal.filter((j) => j.date === selectedDate);

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventTitle.trim()) return;
    store.addEvent({
      title: eventTitle.trim(),
      date: selectedDate,
      time: eventTime || undefined,
      category: eventCat,
    });
    setEventTitle('');
    setEventTime('');
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
        <div>
          <p className="font-label text-label-sm text-primary uppercase tracking-wider">
            Monthly Rhythm
          </p>
          <h1 className="font-headline text-display-lg-mobile lg:text-headline-lg text-on-surface">
            Interactive Monthly Calendar
          </h1>
        </div>
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => shiftMonth(-1)}
            aria-label="Previous month"
            className="w-10 h-10 rounded-full bg-surface-card border border-outline-subtle hover:bg-surface-subtle flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-[20px]">chevron_left</span>
          </button>
          <span className="font-headline text-headline-md text-on-surface min-w-[170px] text-center">
            {monthName}
          </span>
          <button
            type="button"
            onClick={() => shiftMonth(1)}
            aria-label="Next month"
            className="w-10 h-10 rounded-full bg-surface-card border border-outline-subtle hover:bg-surface-subtle flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-[20px]">chevron_right</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setViewYear(yInit);
              setViewMonth(mInit - 1);
              setSelectedDate(today);
            }}
            className="px-gutter-md py-2 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm"
          >
            Today
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg items-start">
        {/* Month Grid */}
        <section className="xl:col-span-8 bg-surface-card border border-outline-subtle rounded-xl p-gutter-md lg:p-gutter-lg shadow-sm">
          <div className="grid grid-cols-7 gap-gutter-xs mb-gutter-sm">
            {WEEKDAYS.map((w) => (
              <div
                key={w}
                className="text-center font-label text-label-sm text-on-surface-muted py-1"
              >
                {w}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-gutter-xs">
            {Array.from({ length: firstDay }).map((_, idx) => (
              <div key={`empty-${idx}`} className="min-h-[76px] sm:min-h-[92px] rounded-lg bg-surface/40" />
            ))}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const day = idx + 1;
              const iso = dateISO(day);
              const isToday = iso === today;
              const isSelected = iso === selectedDate;
              const dayTasks = store.state.tasks.filter((t) => t.date === iso);
              const dayEvents = store.state.events.filter((e) => e.date === iso);
              const dayMood = store.state.moods[iso];

              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => setSelectedDate(iso)}
                  className={`min-h-[76px] sm:min-h-[92px] p-2 rounded-lg border text-left flex flex-col justify-between transition-colors ${
                    isSelected
                      ? 'bg-primary-container/50 border-primary'
                      : 'bg-surface border-outline-subtle/60 hover:bg-surface-subtle/60'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span
                      className={`w-6 h-6 rounded-full inline-flex items-center justify-center font-label text-label-sm tabular-nums ${
                        isToday ? 'bg-primary text-on-primary' : 'text-on-surface'
                      }`}
                    >
                      {day}
                    </span>
                    {dayMood && (
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: MOOD_META[dayMood.mood].color }}
                        title={`Mood: ${MOOD_META[dayMood.mood].label}`}
                      />
                    )}
                  </div>

                  <div className="flex flex-col gap-0.5 w-full overflow-hidden">
                    {dayEvents.slice(0, 1).map((ev) => (
                      <span
                        key={ev.id}
                        className="text-[10px] leading-tight truncate px-1.5 py-0.5 rounded bg-primary-container text-on-primary-container"
                      >
                        {ev.title}
                      </span>
                    ))}
                    {dayTasks.length > 0 && (
                      <span className="font-label text-[10px] text-on-surface-muted truncate">
                        {dayTasks.filter((t) => t.status === 'completed').length}/{dayTasks.length} tasks
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Selected Day Drawer */}
        <aside className="xl:col-span-4 bg-surface-card border border-outline-subtle rounded-xl p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <div className="flex items-start justify-between gap-gutter-sm border-b border-outline-subtle pb-gutter-md">
            <div>
              <h2 className="font-headline text-headline-md text-on-surface">
                {formatLongDate(selectedDate)}
              </h2>
              {selMood && (
                <p className="font-label text-label-sm text-on-surface-muted mt-1 inline-flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px]">
                    {MOOD_META[selMood.mood].icon}
                  </span>
                  {MOOD_META[selMood.mood].label}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => onNavigate('history', selectedDate)}
              className="px-3 py-1 rounded-full bg-surface text-primary border border-outline-subtle hover:bg-surface-subtle font-label text-label-sm shrink-0"
            >
              Full view
            </button>
          </div>

          {/* Events */}
          <div>
            <h3 className="font-title text-title-md text-on-surface mb-gutter-xs">Events</h3>
            {selEvents.length === 0 ? (
              <p className="font-body text-body-md text-on-surface-muted">No events yet.</p>
            ) : (
              <div className="flex flex-col gap-gutter-xs">
                {selEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="flex items-center justify-between gap-gutter-sm p-gutter-sm rounded-lg bg-primary-container/40"
                  >
                    <div className="min-w-0">
                      <p className="font-label text-label-lg text-on-surface truncate">{ev.title}</p>
                      <p className="font-label text-label-sm text-on-surface-muted">
                        {ev.category}
                        {ev.time ? ` · ${ev.time}` : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => store.deleteEvent(ev.id)}
                      aria-label="Delete event"
                      className="text-on-surface-muted hover:text-error"
                    >
                      <span className="material-symbols-outlined text-[16px]">close</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Tasks */}
          <div>
            <h3 className="font-title text-title-md text-on-surface mb-gutter-xs">
              Tasks ({selTasks.length})
            </h3>
            {selTasks.length === 0 ? (
              <p className="font-body text-body-md text-on-surface-muted">No tasks scheduled.</p>
            ) : (
              <div className="flex flex-col gap-gutter-xs">
                {selTasks.map((t) => {
                  const done = t.status === 'completed';
                  const statusMeta = getTaskStatusMeta(t.status);
                  return (
                    <div
                      key={t.id}
                      className="flex flex-col gap-1.5 p-gutter-sm rounded-lg bg-surface hover:bg-surface-subtle text-left"
                    >
                      <div className="flex items-center gap-gutter-sm min-w-0">
                        <button
                          type="button"
                          onClick={() => store.toggleTask(t.id)}
                          aria-label={`Advance status for "${t.title}"`}
                          className="shrink-0"
                        >
                          <span
                            className={`material-symbols-outlined text-[18px] ${statusMeta.iconColor} ${
                              done || t.status === 'in_progress' || t.status === 'almost_done'
                                ? 'icon-filled'
                                : ''
                            }`}
                          >
                            {statusMeta.icon}
                          </span>
                        </button>
                        <span
                          className={`font-body text-body-md truncate flex-1 ${
                            done ? 'line-through text-on-surface-muted' : 'text-on-surface'
                          }`}
                        >
                          {t.title}
                        </span>
                      </div>
                      <div className="pl-6">
                        <TaskStatusPicker
                          status={t.status}
                          compact
                          onChange={(next) => store.setTaskStatus(t.id, next)}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {selJournals.length > 0 && (
            <div className="p-gutter-sm rounded-lg bg-surface border border-outline-subtle">
              <p className="font-label text-label-sm text-primary">Journal Entry</p>
              <p className="font-title text-title-md text-on-surface">{selJournals[0].title}</p>
            </div>
          )}

          {/* Add Event Form */}
          <form onSubmit={handleAddEvent} className="pt-gutter-sm border-t border-outline-subtle flex flex-col gap-gutter-xs">
            <h3 className="font-title text-title-md text-on-surface">Add Event</h3>
            <input
              type="text"
              value={eventTitle}
              onChange={(e) => setEventTitle(e.target.value)}
              placeholder="Event title..."
              className="px-gutter-md py-2 rounded-lg bg-surface border border-outline-subtle font-body text-body-md focus:outline-none focus:border-primary"
            />
            <div className="grid grid-cols-2 gap-gutter-xs">
              <input
                type="time"
                value={eventTime}
                onChange={(e) => setEventTime(e.target.value)}
                className="px-gutter-sm py-2 rounded-lg bg-surface border border-outline-subtle font-body text-body-md"
              />
              <select
                value={eventCat}
                onChange={(e) => setEventCat(e.target.value as CalendarEvent['category'])}
                className="px-gutter-sm py-2 rounded-lg bg-surface border border-outline-subtle font-body text-body-md"
              >
                <option value="Personal">Personal</option>
                <option value="Festival">Festival</option>
                <option value="Birthday">Birthday</option>
                <option value="Appointment">Appointment</option>
                <option value="Milestone">Milestone</option>
              </select>
            </div>
            <button
              type="submit"
              className="mt-1 py-2 rounded-full bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"
            >
              Add to Day
            </button>
          </form>
        </aside>
      </div>
    </div>
  );
};

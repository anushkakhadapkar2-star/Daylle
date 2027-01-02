import React, { useState } from 'react';
import { PlannerStore } from '../store/usePlannerStore';
import { MoodType, RouteId } from '../types';
import { formatLongDate, formatShortDate, getTodayISO, MOOD_META } from '../data/seed';
import { TaskStatusPicker, getTaskStatusMeta } from '../components/TaskStatusPicker';

interface HomeDashboardProps {
  store: PlannerStore;
  searchQuery: string;
  onNavigate: (route: RouteId, date?: string) => void;
  onOpenQuickTask: () => void;
}

const MOOD_LIST: MoodType[] = ['best', 'good', 'neutral', 'low', 'tough'];

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  store,
  searchQuery,
  onNavigate,
  onOpenQuickTask,
}) => {
  const [noteInput, setNoteInput] = useState('');
  const today = getTodayISO();
  const q = searchQuery.trim().toLowerCase();

  const todayTasks = store.state.tasks
    .filter((t) => t.date === today)
    .filter((t) => !q || t.title.toLowerCase().includes(q) || t.category.toLowerCase().includes(q));

  const totalCount = store.state.tasks.filter((t) => t.date === today).length;
  const doneCount = store.state.tasks.filter((t) => t.date === today && t.status === 'completed').length;
  const ongoingCount = store.state.tasks.filter(
    (t) => t.date === today && (t.status === 'in_progress' || t.status === 'almost_done')
  ).length;
  const startCount = store.state.tasks.filter((t) => t.date === today && t.status === 'pending').length;
  const pct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;
  const circumference = 251.2;
  const dashOffset = circumference - (circumference * pct) / 100;

  const todayMood = store.state.moods[today]?.mood;
  const featuredMemory =
    store.state.journal.find((j) => j.isFavorite) || store.state.journal[0];

  const upcomingEvents = [...store.state.events]
    .filter((e) => e.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 4);

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteInput.trim()) return;
    store.addNote(noteInput);
    setNoteInput('');
  };

  const greetingTime = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good Morning';
    if (h < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <div className="flex flex-col gap-gutter-xl">
      {/* Editorial Welcome Hero */}
      <section className="bg-surface-card border border-outline-subtle rounded-xl p-gutter-lg lg:p-gutter-xl shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-center">
        <div className="lg:col-span-7 flex flex-col gap-gutter-md">
          <div className="inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-xs rounded-full bg-primary-container text-on-primary-container w-fit">
            <span className="material-symbols-outlined text-[16px]">wb_twilight</span>
            <span className="font-label text-label-sm">{formatLongDate(today)}</span>
          </div>
          <h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-on-surface text-balance">
            {greetingTime()}, {store.state.profile.name}!
          </h1>
          <p className="font-body text-body-lg text-on-surface-muted max-w-prose">
            {store.state.profile.greetingQuote}
          </p>
          <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
            <button
              type="button"
              onClick={onOpenQuickTask}
              className="inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-full bg-primary text-on-primary hover:bg-primary-hover transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">add</span>
              <span className="font-label text-label-lg">Add today's task</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('journal')}
              className="inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-full bg-surface text-on-surface border border-outline hover:bg-surface-subtle transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">edit_note</span>
              <span className="font-label text-label-lg">Write morning page</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="rounded-lg overflow-hidden border border-outline-subtle aspect-[4/3]">
            <img
              src="/images/home_welcome_morning.jpg"
              alt="Open linen journal with herbal tea in morning light"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Primary Dashboard Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* Left / Center Column */}
        <div className="lg:col-span-8 flex flex-col gap-gutter-lg">
          {/* Progress + Mood */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">
            <article className="bg-surface-card border border-outline-subtle rounded-lg p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md h-full">
              <header className="flex items-center justify-between gap-gutter-sm">
                <div>
                  <h2 className="font-headline text-headline-md text-on-surface">
                    Today's Progress
                  </h2>
                  <p className="font-label text-label-sm text-on-surface-muted">
                    Daily completion overview
                  </p>
                </div>
                <span className="material-symbols-outlined text-primary text-[22px]">
                  donut_large
                </span>
              </header>

              <div className="flex items-center gap-gutter-lg">
                <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
                  <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100" aria-hidden="true">
                    <circle cx="50" cy="50" r="40" stroke="var(--color-surface-subtle)" strokeWidth="8" fill="none" />
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      stroke="var(--color-primary)"
                      strokeWidth="8"
                      fill="none"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      strokeDashoffset={dashOffset}
                      style={{ transition: 'stroke-dashoffset 280ms ease-out' }}
                    />
                  </svg>
                  <span className="absolute font-title text-title-lg text-on-surface tabular-nums">
                    {pct}%
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-gutter-sm flex-1">
                  <div className="p-gutter-sm rounded bg-[#F4D77D] text-[#3B2E05] text-center border border-[#E5C14F]">
                    <p className="font-title text-title-lg tabular-nums">{startCount}</p>
                    <p className="font-label text-label-sm">Start</p>
                  </div>
                  <div className="p-gutter-sm rounded bg-[#DDD0F0] text-[#2F1D4A] text-center border border-[#C6B2E3]">
                    <p className="font-title text-title-lg tabular-nums">{ongoingCount}</p>
                    <p className="font-label text-label-sm">On Going</p>
                  </div>
                  <div className="p-gutter-sm rounded bg-[#B9D8BE] text-[#173624] text-center border border-[#9DC6A4]">
                    <p className="font-title text-title-lg tabular-nums">{doneCount}</p>
                    <p className="font-label text-label-sm">Complete</p>
                  </div>
                </div>
              </div>
            </article>

            <article className="bg-surface-card border border-outline-subtle rounded-lg p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md h-full">
              <header className="flex items-center justify-between gap-gutter-sm">
                <div>
                  <h2 className="font-headline text-headline-md text-on-surface">Today's Mood</h2>
                  <p className="font-label text-label-sm text-on-surface-muted">
                    {todayMood ? `Feeling: ${MOOD_META[todayMood].label}` : 'Tap to check in'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('mood')}
                  className="font-label text-label-sm text-primary hover:underline"
                >
                  View trends
                </button>
              </header>

              <div className="grid grid-cols-5 gap-gutter-xs" role="radiogroup" aria-label="Today's mood">
                {MOOD_LIST.map((mKey) => {
                  const meta = MOOD_META[mKey];
                  const active = todayMood === mKey;
                  return (
                    <button
                      key={mKey}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => store.setMood(today, mKey)}
                      className={`flex flex-col items-center gap-gutter-xs p-gutter-sm rounded-md transition-colors border ${
                        active
                          ? 'bg-primary-container text-on-primary-container border-secondary'
                          : 'bg-surface text-on-surface-muted border-transparent hover:bg-surface-subtle'
                      }`}
                    >
                      <span className={`material-symbols-outlined text-[22px] ${active ? 'icon-filled' : ''}`}>
                        {meta.icon}
                      </span>
                      <span className="font-label text-[11px]">{meta.shortLabel}</span>
                    </button>
                  );
                })}
              </div>
            </article>
          </div>

          {/* Today's Tasks */}
          <section className="bg-surface-card border border-outline-subtle rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between gap-gutter-sm">
              <div>
                <h2 className="font-headline text-headline-md text-on-surface">Today's Tasks</h2>
                <p className="font-label text-label-sm text-on-surface-muted">
                  Focus on what brings calm clarity today
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('tasks')}
                className="font-label text-label-sm text-primary hover:underline"
              >
                Manage all
              </button>
            </header>

            <div className="flex flex-col gap-gutter-sm">
              {todayTasks.length === 0 ? (
                <div className="p-gutter-lg rounded-lg bg-surface text-center">
                  <p className="font-body text-body-md text-on-surface-muted mb-gutter-sm">
                    {q ? 'No matching tasks for today.' : 'Your day is open and peaceful.'}
                  </p>
                  <button
                    type="button"
                    onClick={onOpenQuickTask}
                    className="font-label text-label-sm text-primary hover:underline"
                  >
                    + Add your first task
                  </button>
                </div>
              ) : (
                todayTasks.map((task) => {
                  const done = task.status === 'completed';
                  const statusMeta = getTaskStatusMeta(task.status);
                  return (
                    <div
                      key={task.id}
                      className="flex flex-col sm:flex-row sm:items-center gap-gutter-sm sm:gap-gutter-md p-gutter-md rounded-lg bg-surface hover:bg-surface-subtle/70 border border-outline-subtle/60 transition-colors"
                    >
                      <div className="flex items-center gap-gutter-md flex-1 min-w-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            store.toggleTask(task.id);
                          }}
                          aria-label={`Advance status for "${task.title}" (currently ${statusMeta.label})`}
                          className="shrink-0"
                        >
                          <span
                            className={`material-symbols-outlined text-[24px] ${statusMeta.iconColor} ${
                              done || task.status === 'in_progress' || task.status === 'almost_done'
                                ? 'icon-filled'
                                : ''
                            }`}
                          >
                            {statusMeta.icon}
                          </span>
                        </button>

                        <div className="flex-1 min-w-0">
                          <p
                            className={`font-title text-title-md truncate ${
                              done ? 'line-through text-on-surface-muted' : 'text-on-surface'
                            }`}
                          >
                            {task.title}
                          </p>
                          <div className="flex flex-wrap items-center gap-gutter-sm mt-0.5 font-label text-label-sm text-on-surface-muted">
                            {task.time && <span className="font-mono">{task.time}</span>}
                            <span>{task.category}</span>
                          </div>
                        </div>
                      </div>

                      <div className="self-start sm:self-center pl-9 sm:pl-0">
                        <TaskStatusPicker
                          status={task.status}
                          onChange={(next) => store.setTaskStatus(task.id, next)}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>
        </div>

        {/* Right Column */}
        <div className="lg:col-span-4 flex flex-col gap-gutter-lg">
          {/* Memory of the Day */}
          {featuredMemory ? (
            <article className="bg-surface-card border border-outline-subtle rounded-lg overflow-hidden shadow-sm">
              <div className="aspect-[16/10] overflow-hidden border-b border-outline-subtle">
                <img
                  src={featuredMemory.imageUrl || '/images/memory_winter_lights.jpg'}
                  alt={featuredMemory.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-gutter-lg flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-sm text-primary">Memory of the Day</span>
                  <span className="font-mono text-mono-sm text-on-surface-muted">
                    {formatShortDate(featuredMemory.date)}
                  </span>
                </div>
                <h2 className="font-headline text-headline-md text-on-surface">
                  {featuredMemory.title}
                </h2>
                <p className="font-body text-body-md text-on-surface-muted line-clamp-3">
                  {featuredMemory.content}
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('journal')}
                  className="w-fit mt-1 font-label text-label-sm text-primary hover:underline"
                >
                  Open scrapbook →
                </button>
              </div>
            </article>
          ) : (
            <article className="bg-surface-card border border-outline-subtle rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-sm">
              <span className="font-label text-label-sm text-primary">Memory of the Day</span>
              <h2 className="font-headline text-headline-md text-on-surface">
                Your 2027 story starts here
              </h2>
              <p className="font-body text-body-md text-on-surface-muted">
                No journal memories yet. Write your first entry to feature it right here.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('journal')}
                className="w-fit mt-1 px-gutter-md py-1.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm"
              >
                Write first entry →
              </button>
            </article>
          )}

          {/* Upcoming Events */}
          <section className="bg-surface-card border border-outline-subtle rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-on-surface">Upcoming Events</h2>
              <button
                type="button"
                onClick={() => onNavigate('calendar')}
                className="font-label text-label-sm text-primary hover:underline"
              >
                Calendar
              </button>
            </header>
            <div className="flex flex-col gap-gutter-sm">
              {upcomingEvents.length === 0 ? (
                <p className="font-body text-body-md text-on-surface-muted py-2">
                  No upcoming events yet. Add birthdays, plans, or reminders on the Calendar.
                </p>
              ) : (
                upcomingEvents.map((ev) => (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => onNavigate('history', ev.date)}
                    className="flex items-center gap-gutter-md p-gutter-sm rounded-lg bg-surface hover:bg-surface-subtle transition-colors text-left"
                  >
                    <div className="w-12 h-12 rounded-md bg-primary-container text-on-primary-container flex flex-col items-center justify-center shrink-0">
                      <span className="font-label text-[10px] uppercase leading-none">
                        {new Date(ev.date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short' })}
                      </span>
                      <span className="font-title text-title-md leading-tight tabular-nums">
                        {ev.date.slice(8, 10)}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-title text-title-md text-on-surface truncate">{ev.title}</p>
                      <p className="font-label text-label-sm text-on-surface-muted">
                        {ev.category}
                        {ev.time ? ` · ${ev.time}` : ''}
                      </p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </section>

          {/* Quick Notes */}
          <section className="bg-surface-card border border-outline-subtle rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-on-surface">Quick Notes</h2>
            <form onSubmit={handleAddNote} className="flex gap-gutter-xs">
              <input
                type="text"
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                placeholder="Jot down a passing thought..."
                className="flex-1 min-w-0 px-gutter-md py-gutter-sm rounded-full bg-surface border border-outline-subtle text-body-md focus:outline-none focus:border-primary"
              />
              <button
                type="submit"
                aria-label="Add note"
                className="w-10 h-10 rounded-full bg-primary text-on-primary hover:bg-primary-hover flex items-center justify-center shrink-0"
              >
                <span className="material-symbols-outlined text-[18px]">add</span>
              </button>
            </form>
            <div className="flex flex-col gap-gutter-xs">
              {store.state.notes.length === 0 ? (
                <p className="font-body text-body-md text-on-surface-muted py-1">
                  No notes yet. Jot down anything you want to remember.
                </p>
              ) : (
                store.state.notes.map((n) => (
                  <div
                    key={n.id}
                    className="flex items-start gap-gutter-sm p-gutter-sm rounded-lg bg-surface border border-outline-subtle/50"
                  >
                    <p className="font-body text-body-md text-on-surface flex-1">{n.text}</p>
                    <button
                      type="button"
                      onClick={() => store.deleteNote(n.id)}
                      aria-label="Delete note"
                      className="text-on-surface-muted hover:text-error shrink-0"
                    >
                      <span className="material-symbols-outlined text-[16px]">close</span>
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

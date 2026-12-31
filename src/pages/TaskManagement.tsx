import React, { useState } from 'react';
import { PlannerStore } from '../store/usePlannerStore';
import { TaskCategory, TaskPriority } from '../types';
import { formatShortDate, getTodayISO } from '../data/seed';
import { TaskStatusPicker, getTaskStatusMeta } from '../components/TaskStatusPicker';

interface TaskManagementProps {
  store: PlannerStore;
  searchQuery: string;
  onOpenQuickTask: () => void;
}

type FilterTab = 'all' | 'today' | 'upcoming' | 'completed';

const PRIORITY_DOT: Record<TaskPriority, string> = {
  high: 'bg-error',
  medium: 'bg-secondary',
  low: 'bg-status-completed',
};

const CATEGORIES: Array<'All' | TaskCategory> = [
  'All',
  'Personal',
  'Wellness',
  'Work',
  'Home',
  'Social',
  'Creative',
];

export const TaskManagement: React.FC<TaskManagementProps> = ({
  store,
  searchQuery,
  onOpenQuickTask,
}) => {
  const [tab, setTab] = useState<FilterTab>('all');
  const [category, setCategory] = useState<'All' | TaskCategory>('All');
  const [quickTitle, setQuickTitle] = useState('');
  const today = getTodayISO();
  const q = searchQuery.trim().toLowerCase();

  const filtered = store.state.tasks
    .filter((t) => {
      if (tab === 'today') return t.date === today;
      if (tab === 'upcoming') return t.date > today;
      if (tab === 'completed') return t.status === 'completed';
      return true;
    })
    .filter((t) => category === 'All' || t.category === category)
    .filter(
      (t) =>
        !q ||
        t.title.toLowerCase().includes(q) ||
        (t.description || '').toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q)
    );

  const todayList = filtered.filter((t) => t.date === today);
  const upcomingList = filtered.filter((t) => t.date > today);
  const pastList = filtered.filter((t) => t.date < today);

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;
    store.addTask({
      title: quickTitle.trim(),
      date: today,
      category: category === 'All' ? 'Personal' : category,
      priority: 'medium',
      status: 'pending',
    });
    setQuickTitle('');
  };

  const renderGroup = (title: string, icon: string, tasks: typeof filtered) => {
    if (tasks.length === 0) return null;
    return (
      <section className="flex flex-col gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm">
          <span className="material-symbols-outlined text-primary text-[20px]">{icon}</span>
          <h2 className="font-headline text-headline-md text-on-surface">{title}</h2>
          <span className="px-2.5 py-0.5 rounded-full bg-surface-subtle font-mono text-mono-sm text-on-surface-muted tabular-nums">
            {tasks.length}
          </span>
        </div>

        <div className="flex flex-col gap-gutter-sm">
          {tasks.map((t) => {
            const done = t.status === 'completed';
            const statusMeta = getTaskStatusMeta(t.status);
            return (
              <article
                key={t.id}
                onClick={() => store.toggleTask(t.id)}
                title="Click to move status: Start → On Going → Complete"
                className="cursor-pointer bg-surface-card border border-outline-subtle rounded-lg p-gutter-md flex flex-col sm:flex-row sm:items-center gap-gutter-md hover:border-secondary transition-colors"
              >
                <div className="flex items-start gap-gutter-md flex-1 min-w-0">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      store.toggleTask(t.id);
                    }}
                    aria-label={`Advance status for "${t.title}" (currently ${statusMeta.label})`}
                    className="mt-0.5 shrink-0"
                  >
                    <span
                      className={`material-symbols-outlined text-[24px] ${statusMeta.iconColor} ${
                        done || t.status === 'in_progress' || t.status === 'almost_done'
                          ? 'icon-filled'
                          : ''
                      }`}
                    >
                      {statusMeta.icon}
                    </span>
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${PRIORITY_DOT[t.priority]}`}
                        title={`${t.priority} priority`}
                      />
                      <h3
                        className={`font-title text-title-md truncate ${
                          done ? 'line-through text-on-surface-muted' : 'text-on-surface'
                        }`}
                      >
                        {t.title}
                      </h3>
                    </div>
                    {t.description && (
                      <p className="font-body text-body-md text-on-surface-muted mt-0.5">
                        {t.description}
                      </p>
                    )}
                    <div className="flex flex-wrap items-center gap-gutter-sm mt-1.5 font-label text-label-sm text-on-surface-muted">
                      <span className="inline-flex items-center gap-1">
                        <span className="material-symbols-outlined text-[14px]">event</span>
                        {t.date === today ? 'Today' : formatShortDate(t.date)}
                      </span>
                      {t.time && <span className="font-mono">{t.time}</span>}
                      <span className="px-2 py-0.5 rounded-full bg-surface border border-outline-subtle">
                        {t.category}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-gutter-sm self-end sm:self-center">
                  <TaskStatusPicker
                    status={t.status}
                    onChange={(next) => store.setTaskStatus(t.id, next)}
                  />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      store.deleteTask(t.id);
                    }}
                    aria-label={`Delete "${t.title}"`}
                    className="w-8 h-8 rounded-full text-on-surface-muted hover:text-error hover:bg-surface-subtle flex items-center justify-center"
                  >
                    <span className="material-symbols-outlined text-[18px]">delete</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    );
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
        <div>
          <p className="font-label text-label-sm text-primary uppercase tracking-wider">
            Daily Flow
          </p>
          <h1 className="font-headline text-display-lg-mobile lg:text-headline-lg text-on-surface">
            Daily Task Management
          </h1>
          <p className="font-body text-body-md text-on-surface-muted">
            Click a task to move through Start (yellow), On Going (purple), and Complete (green) — or use the status dropdown on any task.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenQuickTask}
          className="inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-full bg-primary text-on-primary hover:bg-primary-hover w-fit"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          <span className="font-label text-label-lg">Create New Task</span>
        </button>
      </header>

      {/* Inline quick add bar */}
      <form
        onSubmit={handleQuickAdd}
        className="bg-surface-card border border-outline-subtle rounded-xl p-gutter-md flex flex-col sm:flex-row gap-gutter-sm"
      >
        <input
          type="text"
          value={quickTitle}
          onChange={(e) => setQuickTitle(e.target.value)}
          placeholder="Add a quick task for today and press Enter..."
          className="flex-1 px-gutter-md py-gutter-sm rounded-full bg-surface border border-outline-subtle focus:outline-none focus:border-primary font-body text-body-md"
        />
        <button
          type="submit"
          className="px-gutter-lg py-gutter-sm rounded-full bg-primary-container text-on-primary-container hover:bg-secondary/40 font-label text-label-lg"
        >
          Add to Today
        </button>
      </form>

      {/* Tabs + Category chips */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
        <div className="inline-flex items-center p-1 rounded-full bg-surface-card border border-outline-subtle w-fit">
          {(
            [
              ['all', 'All'],
              ['today', 'Today'],
              ['upcoming', 'Upcoming'],
              ['completed', 'Completed'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`px-gutter-md py-1.5 rounded-full font-label text-label-sm transition-colors ${
                tab === id
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface-muted hover:text-on-surface'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-gutter-xs">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`px-3 py-1 rounded-full font-label text-label-sm border transition-colors ${
                category === c
                  ? 'bg-primary-container text-on-primary-container border-secondary'
                  : 'bg-surface-card text-on-surface-muted border-outline-subtle hover:bg-surface-subtle'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Grouped lists */}
      <div className="flex flex-col gap-gutter-xl">
        {renderGroup("Today's Tasks", 'today', todayList)}
        {renderGroup('Upcoming Tasks', 'upcoming', upcomingList)}
        {renderGroup('Past & Overdue', 'history', pastList)}
        {filtered.length === 0 && (
          <div className="bg-surface-card border border-outline-subtle rounded-xl p-gutter-xl text-center">
            <span className="material-symbols-outlined text-[40px] text-secondary mb-2">
              task_alt
            </span>
            <p className="font-headline text-headline-md text-on-surface">All clear here</p>
            <p className="font-body text-body-md text-on-surface-muted mt-1">
              No tasks match your current filter.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

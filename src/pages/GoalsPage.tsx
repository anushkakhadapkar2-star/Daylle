import React, { useState } from 'react';
import { PlannerStore } from '../store/usePlannerStore';
import { formatShortDate, getTodayISO, offsetDateISO } from '../data/seed';
import { TaskCategory } from '../types';

interface GoalsPageProps {
  store: PlannerStore;
}

export const GoalsPage: React.FC<GoalsPageProps> = ({ store }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [targetDate, setTargetDate] = useState(offsetDateISO(getTodayISO(), 30));
  const [category, setCategory] = useState<TaskCategory>('Personal');
  const [milestoneInputs, setMilestoneInputs] = useState<Record<string, string>>({});

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    store.addGoal({
      title: title.trim(),
      description: description.trim() || 'Steady steps toward what matters most.',
      category,
      targetDate,
      milestones: [],
    });
    setTitle('');
    setDescription('');
  };

  const handleAddMilestone = (goalId: string) => {
    const val = (milestoneInputs[goalId] || '').trim();
    if (!val) return;
    store.addMilestone(goalId, val);
    setMilestoneInputs((prev) => ({ ...prev, [goalId]: '' }));
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <header>
        <p className="font-label text-label-sm text-primary uppercase tracking-wider">
          Intentions & Vision
        </p>
        <h1 className="font-headline text-display-lg-mobile lg:text-headline-lg text-on-surface">
          Life Goals
        </h1>
      </header>

      <form
        onSubmit={handleAddGoal}
        className="bg-surface-card border border-outline-subtle rounded-xl p-gutter-lg shadow-sm grid grid-cols-1 md:grid-cols-12 gap-gutter-sm"
      >
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="New goal title..."
          className="md:col-span-4 px-gutter-md py-2 rounded-lg bg-surface border border-outline-subtle font-body text-body-md focus:outline-none focus:border-primary"
        />
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Short why / intention..."
          className="md:col-span-3 px-gutter-md py-2 rounded-lg bg-surface border border-outline-subtle font-body text-body-md"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as TaskCategory)}
          className="md:col-span-2 px-gutter-sm py-2 rounded-lg bg-surface border border-outline-subtle font-body text-body-md"
        >
          <option value="Personal">Personal</option>
          <option value="Wellness">Wellness</option>
          <option value="Creative">Creative</option>
          <option value="Home">Home</option>
          <option value="Work">Work</option>
        </select>
        <input
          type="date"
          value={targetDate}
          onChange={(e) => setTargetDate(e.target.value)}
          className="md:col-span-2 px-gutter-sm py-2 rounded-lg bg-surface border border-outline-subtle font-body text-body-md"
        />
        <button
          type="submit"
          className="md:col-span-1 py-2 px-3 rounded-lg bg-primary text-on-primary hover:bg-primary-hover font-label text-label-sm"
        >
          Add
        </button>
      </form>

      {store.state.goals.length === 0 ? (
        <div className="bg-surface-card border border-outline-subtle rounded-xl p-gutter-xl text-center">
          <span className="material-symbols-outlined text-[40px] text-secondary mb-2">flag</span>
          <p className="font-headline text-headline-md text-on-surface">No goals yet</p>
          <p className="font-body text-body-md text-on-surface-muted mt-1">
            Add your first 2027 goal above and break it down into gentle milestones.
          </p>
        </div>
      ) : (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
        {store.state.goals.map((g) => {
          const total = g.milestones.length;
          const done = g.milestones.filter((m) => m.done).length;
          const pct = total > 0 ? Math.round((done / total) * 100) : 0;

          return (
            <article
              key={g.id}
              className="bg-surface-card border border-outline-subtle rounded-xl p-gutter-lg shadow-sm flex flex-col gap-gutter-md"
            >
              <div className="flex items-start justify-between gap-gutter-sm">
                <div>
                  <span className="px-2.5 py-0.5 rounded-full bg-primary-container/60 text-on-primary-container font-label text-[11px]">
                    {g.category} · Target {formatShortDate(g.targetDate)}
                  </span>
                  <h2 className="font-headline text-headline-md text-on-surface mt-2">{g.title}</h2>
                  <p className="font-body text-body-md text-on-surface-muted mt-0.5">
                    {g.description}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => store.deleteGoal(g.id)}
                  aria-label={`Delete ${g.title}`}
                  className="text-on-surface-muted hover:text-error"
                >
                  <span className="material-symbols-outlined text-[18px]">delete</span>
                </button>
              </div>

              <div>
                <div className="flex justify-between font-label text-label-sm mb-1">
                  <span className="text-on-surface-muted">Progress</span>
                  <span className="font-mono text-primary tabular-nums">{pct}%</span>
                </div>
                <div className="h-2.5 rounded-full bg-surface-subtle overflow-hidden">
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                {g.milestones.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => store.toggleMilestone(g.id, m.id)}
                    className="flex items-center gap-gutter-sm p-2 rounded-lg bg-surface hover:bg-surface-subtle text-left"
                  >
                    <span
                      className={`material-symbols-outlined text-[20px] ${
                        m.done ? 'text-primary icon-filled' : 'text-on-surface-muted'
                      }`}
                    >
                      {m.done ? 'check_circle' : 'radio_button_unchecked'}
                    </span>
                    <span
                      className={`font-body text-body-md ${
                        m.done ? 'line-through text-on-surface-muted' : 'text-on-surface'
                      }`}
                    >
                      {m.title}
                    </span>
                  </button>
                ))}
              </div>

              <div className="flex gap-gutter-xs pt-gutter-xs border-t border-outline-subtle">
                <input
                  type="text"
                  value={milestoneInputs[g.id] || ''}
                  onChange={(e) =>
                    setMilestoneInputs((prev) => ({ ...prev, [g.id]: e.target.value }))
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddMilestone(g.id);
                    }
                  }}
                  placeholder="Add a milestone step..."
                  className="flex-1 px-gutter-md py-1.5 rounded-full bg-surface border border-outline-subtle font-body text-body-md focus:outline-none focus:border-primary"
                />
                <button
                  type="button"
                  onClick={() => handleAddMilestone(g.id)}
                  className="px-gutter-md py-1.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm"
                >
                  Add
                </button>
              </div>
            </article>
          );
        })}
      </div>
      )}
    </div>
  );
};

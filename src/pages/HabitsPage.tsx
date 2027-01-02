import React, { useState } from 'react';
import { PlannerStore } from '../store/usePlannerStore';
import { getTodayISO, offsetDateISO } from '../data/seed';
import { TaskCategory } from '../types';

interface HabitsPageProps {
  store: PlannerStore;
}

const ICONS = ['local_cafe', 'directions_walk', 'menu_book', 'water_drop', 'edit_note', 'self_improvement', 'bedtime', 'fitness_center'];

export const HabitsPage: React.FC<HabitsPageProps> = ({ store }) => {
  const today = getTodayISO();
  const last7 = Array.from({ length: 7 }, (_, i) => offsetDateISO(today, i - 6));
  const [title, setTitle] = useState('');
  const [icon, setIcon] = useState(ICONS[0]);
  const [category, setCategory] = useState<TaskCategory>('Wellness');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    store.addHabit({ title: title.trim(), icon, category, targetDaysPerWeek: 5 });
    setTitle('');
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <header>
        <p className="font-label text-label-sm text-primary uppercase tracking-wider">
          Daily Rituals
        </p>
        <h1 className="font-headline text-display-lg-mobile lg:text-headline-lg text-on-surface">
          Habit Tracker
        </h1>
        <p className="font-body text-body-md text-on-surface-muted">
          Gentle consistency over perfection. Tap any day square to mark your ritual complete.
        </p>
      </header>

      <form
        onSubmit={handleAdd}
        className="bg-surface-card border border-outline-subtle rounded-xl p-gutter-md flex flex-col md:flex-row gap-gutter-sm items-stretch md:items-center"
      >
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="New daily ritual (e.g. 10-min stretching)..."
          className="flex-1 px-gutter-md py-2 rounded-full bg-surface border border-outline-subtle focus:outline-none focus:border-primary font-body text-body-md"
        />
        <select
          value={icon}
          onChange={(e) => setIcon(e.target.value)}
          className="px-gutter-md py-2 rounded-full bg-surface border border-outline-subtle font-body text-body-md"
        >
          {ICONS.map((ic) => (
            <option key={ic} value={ic}>
              {ic.replace('_', ' ')}
            </option>
          ))}
        </select>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as TaskCategory)}
          className="px-gutter-md py-2 rounded-full bg-surface border border-outline-subtle font-body text-body-md"
        >
          <option value="Wellness">Wellness</option>
          <option value="Personal">Personal</option>
          <option value="Creative">Creative</option>
          <option value="Home">Home</option>
          <option value="Work">Work</option>
        </select>
        <button
          type="submit"
          className="px-gutter-lg py-2 rounded-full bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"
        >
          Add Habit
        </button>
      </form>

      <div className="bg-surface-card border border-outline-subtle rounded-xl p-gutter-md lg:p-gutter-lg overflow-x-auto shadow-sm">
        {store.state.habits.length === 0 ? (
          <div className="text-center py-8">
            <span className="material-symbols-outlined text-[40px] text-secondary mb-2">
              self_improvement
            </span>
            <p className="font-headline text-headline-md text-on-surface">No habits yet</p>
            <p className="font-body text-body-md text-on-surface-muted mt-1">
              Add your first daily ritual above to start tracking your 2027 streak.
            </p>
          </div>
        ) : (
        <table className="w-full min-w-[640px] border-collapse">
          <thead>
            <tr className="border-b border-outline-subtle">
              <th className="text-left py-3 pr-4 font-label text-label-sm text-on-surface-muted">
                Ritual
              </th>
              {last7.map((d) => {
                const dt = new Date(d + 'T00:00:00');
                const isToday = d === today;
                return (
                  <th
                    key={d}
                    className={`text-center py-3 px-1 font-label text-label-sm ${
                      isToday ? 'text-primary font-semibold' : 'text-on-surface-muted'
                    }`}
                  >
                    <div>{dt.toLocaleDateString('en-US', { weekday: 'short' })}</div>
                    <div className="font-mono text-[11px] tabular-nums">{d.slice(8, 10)}</div>
                  </th>
                );
              })}
              <th className="text-right py-3 pl-4 font-label text-label-sm text-on-surface-muted">
                Week
              </th>
              <th className="w-10" />
            </tr>
          </thead>
          <tbody>
            {store.state.habits.map((h) => {
              const weekDone = last7.filter((d) => h.completedDates.includes(d)).length;
              return (
                <tr key={h.id} className="border-b border-outline-subtle/50 last:border-none">
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-gutter-sm">
                      <span className="w-9 h-9 rounded-full bg-primary-container/60 text-on-primary-container flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-[18px]">{h.icon}</span>
                      </span>
                      <div>
                        <p className="font-title text-title-md text-on-surface">{h.title}</p>
                        <p className="font-label text-label-sm text-on-surface-muted">
                          {h.category} · {h.targetDaysPerWeek}×/week
                        </p>
                      </div>
                    </div>
                  </td>
                  {last7.map((d) => {
                    const checked = h.completedDates.includes(d);
                    return (
                      <td key={d} className="text-center py-3 px-1">
                        <button
                          type="button"
                          onClick={() => store.toggleHabitDate(h.id, d)}
                          aria-label={`Toggle ${h.title} on ${d}`}
                          className={`w-9 h-9 rounded-lg border inline-flex items-center justify-center transition-colors ${
                            checked
                              ? 'bg-status-completed border-secondary/40 text-on-status'
                              : 'bg-surface border-outline-subtle text-transparent hover:border-secondary'
                          }`}
                        >
                          <span className="material-symbols-outlined text-[18px]">check</span>
                        </button>
                      </td>
                    );
                  })}
                  <td className="text-right py-3 pl-4 font-mono text-mono-sm text-on-surface tabular-nums">
                    {weekDone}/{h.targetDaysPerWeek}
                  </td>
                  <td className="text-right">
                    <button
                      type="button"
                      onClick={() => store.deleteHabit(h.id)}
                      aria-label={`Delete ${h.title}`}
                      className="text-on-surface-muted hover:text-error"
                    >
                      <span className="material-symbols-outlined text-[18px]">delete</span>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        )}
      </div>
    </div>
  );
};

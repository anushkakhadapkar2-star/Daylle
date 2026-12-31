import React from 'react';
import { PlannerStore } from '../store/usePlannerStore';
import { getTodayISO, MOOD_META } from '../data/seed';
import { MoodType } from '../types';
import { TaskStatusPicker, getTaskStatusMeta } from './TaskStatusPicker';

interface WidgetModalProps {
  open: boolean;
  onClose: () => void;
  store: PlannerStore;
}

const MOODS: MoodType[] = ['best', 'good', 'neutral', 'low', 'tough'];

export const WidgetModal: React.FC<WidgetModalProps> = ({ open, onClose, store }) => {
  if (!open) return null;
  const today = getTodayISO();
  const [y, m, d] = today.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const headerLabel = dt.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  const todayTasks = store.state.tasks.filter((t) => t.date === today);
  const completedCount = todayTasks.filter((t) => t.status === 'completed').length;
  const pct = todayTasks.length ? Math.round((completedCount / todayTasks.length) * 100) : 0;
  const todayMood = store.state.moods[today]?.mood;

  return (
    <div
      className="fixed inset-0 z-50 bg-dark-charcoal/40 backdrop-blur-[2px] flex items-center justify-center p-gutter-md"
      role="dialog"
      aria-modal="true"
      aria-label="My Life Planner Compact Widget"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[360px] bg-surface-card border border-outline-subtle rounded-[28px] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-primary-container/60 px-gutter-lg py-gutter-md flex items-center justify-between border-b border-outline-subtle">
          <div>
            <p className="font-label text-label-sm text-on-primary-container/80 uppercase tracking-wider">
              Daily Widget
            </p>
            <h2 className="font-headline text-headline-md text-on-primary-container">
              {headerLabel}
            </h2>
          </div>
          <div className="flex items-center gap-gutter-sm">
            <span className="px-3 py-1 rounded-full bg-surface-card text-on-surface font-mono text-mono-sm tabular-nums border border-outline-subtle">
              {pct}%
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close widget"
              className="w-8 h-8 rounded-full bg-surface-card/80 hover:bg-surface-card flex items-center justify-center"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          </div>
        </div>

        <div className="p-gutter-lg flex flex-col gap-gutter-lg">
          <div>
            <div className="flex items-center justify-between mb-gutter-sm">
              <h3 className="font-title text-title-md text-on-surface">Today’s Tasks</h3>
              <span className="font-label text-label-sm text-on-surface-muted">
                {completedCount}/{todayTasks.length} done
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs max-h-56 overflow-y-auto pr-1">
              {todayTasks.length === 0 ? (
                <p className="font-body text-body-md text-on-surface-muted py-4 text-center">
                  No tasks scheduled for today yet.
                </p>
              ) : (
                todayTasks.map((t) => {
                  const done = t.status === 'completed';
                  const statusMeta = getTaskStatusMeta(t.status);
                  return (
                    <div
                      key={t.id}
                      className="flex flex-col gap-1.5 p-gutter-sm rounded-lg bg-surface hover:bg-surface-subtle transition-colors text-left"
                    >
                      <div className="flex items-center gap-gutter-sm min-w-0">
                        <button
                          type="button"
                          onClick={() => store.toggleTask(t.id)}
                          aria-label={`Advance status for "${t.title}"`}
                          className="shrink-0"
                        >
                          <span
                            className={`material-symbols-outlined text-[20px] ${statusMeta.iconColor} ${
                              done || t.status === 'in_progress' || t.status === 'almost_done'
                                ? 'icon-filled'
                                : ''
                            }`}
                          >
                            {statusMeta.icon}
                          </span>
                        </button>
                        <span
                          className={`font-body text-body-md flex-1 truncate ${
                            done ? 'line-through text-on-surface-muted' : 'text-on-surface'
                          }`}
                        >
                          {t.title}
                        </span>
                      </div>
                      <div className="pl-7">
                        <TaskStatusPicker
                          status={t.status}
                          compact
                          onChange={(next) => store.setTaskStatus(t.id, next)}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="pt-gutter-sm border-t border-outline-subtle">
            <h3 className="font-title text-title-md text-on-surface mb-gutter-sm">Today’s Mood</h3>
            <div className="grid grid-cols-5 gap-gutter-xs">
              {MOODS.map((mKey) => {
                const meta = MOOD_META[mKey];
                const active = todayMood === mKey;
                return (
                  <button
                    key={mKey}
                    type="button"
                    onClick={() => store.setMood(today, mKey)}
                    className={`flex flex-col items-center gap-1 p-2 rounded-lg border transition-colors ${
                      active
                        ? 'bg-primary-container text-on-primary-container border-secondary'
                        : 'bg-surface text-on-surface-muted border-transparent hover:bg-surface-subtle'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[20px]">{meta.icon}</span>
                    <span className="font-label text-[10px]">{meta.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

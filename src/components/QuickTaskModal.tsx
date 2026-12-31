import React, { useState } from 'react';
import { TaskCategory, TaskPriority, TaskStatus } from '../types';
import { getTodayISO } from '../data/seed';

interface QuickTaskModalProps {
  open: boolean;
  defaultDate?: string;
  onClose: () => void;
  onAdd: (task: {
    title: string;
    description?: string;
    date: string;
    time?: string;
    category: TaskCategory;
    priority: TaskPriority;
    status: TaskStatus;
  }) => void;
}

const CATEGORIES: TaskCategory[] = ['Personal', 'Wellness', 'Work', 'Home', 'Social', 'Creative'];

export const QuickTaskModal: React.FC<QuickTaskModalProps> = ({
  open,
  defaultDate,
  onClose,
  onAdd,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(defaultDate || getTodayISO());
  const [time, setTime] = useState('');
  const [category, setCategory] = useState<TaskCategory>('Personal');
  const [priority, setPriority] = useState<TaskPriority>('medium');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAdd({
      title: title.trim(),
      description: description.trim() || undefined,
      date: date || getTodayISO(),
      time: time || undefined,
      category,
      priority,
      status: 'pending',
    });
    setTitle('');
    setDescription('');
    setTime('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-dark-charcoal/40 backdrop-blur-[2px] flex items-center justify-center p-gutter-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-task-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-surface-card border border-outline-subtle rounded-xl shadow-xl p-gutter-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-gutter-md">
          <h2 id="quick-task-title" className="font-headline text-headline-md text-on-surface">
            Quick Add Task
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-full text-on-surface-muted hover:bg-surface-subtle flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
          <div>
            <label className="block font-label text-label-sm text-on-surface-muted mb-1">
              Task title *
            </label>
            <input
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Write morning gratitude page"
              className="w-full px-gutter-md py-gutter-sm rounded-lg bg-surface border border-outline-subtle focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary font-body text-body-md"
            />
          </div>

          <div>
            <label className="block font-label text-label-sm text-on-surface-muted mb-1">
              Notes (optional)
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add any calm detail or reminder..."
              className="w-full px-gutter-md py-gutter-sm rounded-lg bg-surface border border-outline-subtle focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary font-body text-body-md resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-gutter-md">
            <div>
              <label className="block font-label text-label-sm text-on-surface-muted mb-1">
                Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-gutter-md py-gutter-sm rounded-lg bg-surface border border-outline-subtle focus:outline-none focus:border-primary font-body text-body-md"
              />
            </div>
            <div>
              <label className="block font-label text-label-sm text-on-surface-muted mb-1">
                Time (optional)
              </label>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-gutter-md py-gutter-sm rounded-lg bg-surface border border-outline-subtle focus:outline-none focus:border-primary font-body text-body-md"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-gutter-md">
            <div>
              <label className="block font-label text-label-sm text-on-surface-muted mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as TaskCategory)}
                className="w-full px-gutter-md py-gutter-sm rounded-lg bg-surface border border-outline-subtle focus:outline-none focus:border-primary font-body text-body-md"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-label text-label-sm text-on-surface-muted mb-1">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="w-full px-gutter-md py-gutter-sm rounded-lg bg-surface border border-outline-subtle focus:outline-none focus:border-primary font-body text-body-md"
              >
                <option value="low">Gentle / Low</option>
                <option value="medium">Standard / Medium</option>
                <option value="high">Important / High</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-end gap-gutter-sm pt-gutter-sm">
            <button
              type="button"
              onClick={onClose}
              className="px-gutter-lg py-gutter-sm rounded-full border border-outline text-on-surface hover:bg-surface-subtle font-label text-label-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"
            >
              <span className="material-symbols-outlined text-[18px]">add</span>
              Add Task
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

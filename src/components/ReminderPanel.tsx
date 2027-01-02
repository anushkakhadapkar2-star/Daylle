import React, { useState } from 'react';
import { Reminder, ReminderCartoonId, ReminderRepeat, RouteId, Task } from '../types';
import { formatShortDate, getTodayISO, REMINDER_CARTOONS } from '../data/seed';

export interface DeadlineItem {
  task: Task;
  minutesLeft: number; // negative means overdue
  label: string;
  urgency: 'overdue' | 'soon' | 'today';
}

interface ReminderPanelProps {
  open: boolean;
  onClose: () => void;
  reminders: Reminder[];
  deadlineItems: DeadlineItem[];
  pendingTodayCount: number;
  upcomingEventsCount: number;
  onCompleteTask: (id: string) => void;
  onAddReminder: (input: {
    title: string;
    time: string;
    date?: string;
    repeat: ReminderRepeat;
    cartoon: ReminderCartoonId;
    enabled: boolean;
  }) => void;
  onToggleEnabled: (id: string) => void;
  onToggleDoneToday: (id: string) => void;
  onDelete: (id: string) => void;
  onNavigate: (route: RouteId) => void;
}

export const ReminderPanel: React.FC<ReminderPanelProps> = ({
  open,
  onClose,
  reminders,
  deadlineItems,
  pendingTodayCount,
  upcomingEventsCount,
  onCompleteTask,
  onAddReminder,
  onToggleEnabled,
  onToggleDoneToday,
  onDelete,
  onNavigate,
}) => {
  const today = getTodayISO();
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('09:00');
  const [repeat, setRepeat] = useState<ReminderRepeat>('daily');
  const [date, setDate] = useState(today);
  const [cartoon, setCartoon] = useState<ReminderCartoonId>('planner');
  const [showForm, setShowForm] = useState(true);
  const [notifPerm, setNotifPerm] = useState<NotificationPermission | 'unsupported'>(() =>
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'unsupported'
  );

  if (!open) return null;

  const activeTodayCount = reminders.filter(
    (r) => r.enabled && r.doneDate !== today && (r.repeat !== 'once' || !r.date || r.date === today)
  ).length;

  const heroCartoon =
    activeTodayCount === 0 && pendingTodayCount === 0
      ? REMINDER_CARTOONS.find((c) => c.id === 'star')!
      : REMINDER_CARTOONS.find((c) => c.id === 'planner')!;

  const handleRequestBrowserNotif = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    const perm = await Notification.requestPermission();
    setNotifPerm(perm);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddReminder({
      title: title.trim(),
      time: time || '09:00',
      date: repeat === 'once' ? date : undefined,
      repeat,
      cartoon,
      enabled: true,
    });
    setTitle('');
    setShowForm(false);
  };

  const getCartoonMeta = (id: ReminderCartoonId) =>
    REMINDER_CARTOONS.find((c) => c.id === id) || REMINDER_CARTOONS[0];

  const sortedReminders = [...reminders].sort((a, b) => a.time.localeCompare(b.time));

  return (
    <div
      className="fixed inset-0 z-50 bg-dark-charcoal/25 backdrop-blur-[1px] flex justify-end"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Reminders and Notifications"
    >
      <aside
        className="w-full max-w-md bg-surface-card border-l border-outline-subtle h-full shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-gutter-lg py-gutter-md border-b border-outline-subtle flex items-center justify-between bg-surface/60">
          <div>
            <p className="font-label text-[11px] uppercase tracking-wider text-primary">
              Gentle Nudges
            </p>
            <h2 className="font-headline text-headline-md text-on-surface">
              Reminders & Notifications
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close reminders panel"
            className="w-9 h-9 rounded-full hover:bg-surface-subtle flex items-center justify-center text-on-surface-muted"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto p-gutter-lg flex flex-col gap-gutter-lg">
          {/* Cute Cartoon Hero Greeting */}
          <div className="rounded-2xl border border-outline-subtle p-gutter-md flex items-center gap-gutter-md bg-[#FFFDF8] shadow-sm">
            <div
              className="w-20 h-20 rounded-2xl overflow-hidden shrink-0 border border-outline-subtle/70 flex items-center justify-center"
              style={{ backgroundColor: heroCartoon.bg }}
            >
              <img
                src={heroCartoon.image}
                alt={heroCartoon.label}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-headline text-title-lg text-on-surface">
                {activeTodayCount === 0 && pendingTodayCount === 0
                  ? 'All cozy & caught up!'
                  : `You have ${activeTodayCount} reminder${activeTodayCount === 1 ? '' : 's'} today`}
              </p>
              <p className="font-body text-body-md text-on-surface-muted mt-0.5">
                Pick a cute buddy to tap you on the shoulder at just the right time.
              </p>
            </div>
          </div>

          {/* Task Deadline Alerts */}
          {deadlineItems.length > 0 && (
            <div className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between">
                <h3 className="font-title text-title-md text-on-surface inline-flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[18px] text-primary">schedule</span>
                  Task Deadlines Coming Close
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-[#F4D77D] text-[#3B2E05] font-mono text-[11px] font-semibold">
                  {deadlineItems.length}
                </span>
              </div>
              <div className="flex flex-col gap-2">
                {deadlineItems.map((item) => {
                  const buddy =
                    item.urgency === 'overdue'
                      ? getCartoonMeta('planner')
                      : item.urgency === 'soon'
                      ? getCartoonMeta('tea')
                      : getCartoonMeta('water');
                  const pillCls =
                    item.urgency === 'overdue'
                      ? 'bg-[#E9A6A1] text-[#3A1613]'
                      : item.urgency === 'soon'
                      ? 'bg-[#F4D77D] text-[#3B2E05]'
                      : 'bg-[#DDD0F0] text-[#2F1D4A]';
                  return (
                    <div
                      key={item.task.id}
                      className="rounded-xl border border-outline-subtle bg-[#FFFDF8] p-2.5 flex items-center gap-2.5 shadow-sm"
                    >
                      <div
                        className="w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-outline-subtle/60"
                        style={{ backgroundColor: buddy.bg }}
                      >
                        <img src={buddy.image} alt={buddy.label} className="w-full h-full object-cover" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-title text-body-md text-on-surface truncate font-semibold">
                          {item.task.title}
                        </p>
                        <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                          <span className={`px-2 py-0.5 rounded-full font-label text-[10px] font-semibold ${pillCls}`}>
                            {item.label}
                          </span>
                          {item.task.time && (
                            <span className="font-mono text-[11px] text-on-surface-muted">
                              {item.task.time}
                            </span>
                          )}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onCompleteTask(item.task.id)}
                        title="Mark task Complete"
                        className="px-2.5 py-1 rounded-full bg-[#B9D8BE] text-[#173624] font-label text-[11px] font-semibold hover:opacity-90 shrink-0"
                      >
                        Done ✓
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Add Reminder Button / Form */}
          <div>
            <div className="flex items-center justify-between mb-gutter-sm">
              <h3 className="font-title text-title-md text-on-surface">Custom Reminders</h3>
              <button
                type="button"
                onClick={() => setShowForm((s) => !s)}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm hover:opacity-90"
              >
                <span className="material-symbols-outlined text-[15px]">
                  {showForm ? 'remove' : 'add'}
                </span>
                {showForm ? 'Hide form' : 'New reminder'}
              </button>
            </div>

            {showForm && (
              <form
                onSubmit={handleSubmit}
                className="rounded-xl bg-surface border border-outline-subtle p-gutter-md flex flex-col gap-gutter-sm mb-gutter-md"
              >
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Drink warm water, stretch, journal..."
                  className="px-gutter-md py-2 rounded-lg bg-surface-card border border-outline-subtle font-body text-body-md focus:outline-none focus:border-primary"
                />

                <div className="grid grid-cols-2 gap-gutter-xs">
                  <div>
                    <label className="block font-label text-[11px] text-on-surface-muted mb-0.5">
                      Time
                    </label>
                    <input
                      type="time"
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      className="w-full px-gutter-sm py-1.5 rounded-lg bg-surface-card border border-outline-subtle font-mono text-mono-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-label text-[11px] text-on-surface-muted mb-0.5">
                      Repeat
                    </label>
                    <select
                      value={repeat}
                      onChange={(e) => setRepeat(e.target.value as ReminderRepeat)}
                      className="w-full px-gutter-sm py-1.5 rounded-lg bg-surface-card border border-outline-subtle font-body text-body-md"
                    >
                      <option value="daily">Daily</option>
                      <option value="weekdays">Weekdays</option>
                      <option value="once">Once</option>
                    </select>
                  </div>
                </div>

                {repeat === 'once' && (
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="px-gutter-sm py-1.5 rounded-lg bg-surface-card border border-outline-subtle font-body text-body-md"
                  />
                )}

                <div>
                  <label className="block font-label text-[11px] text-on-surface-muted mb-1.5">
                    Choose your cute reminder buddy
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {REMINDER_CARTOONS.map((c) => {
                      const active = cartoon === c.id;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setCartoon(c.id)}
                          className={`flex flex-col items-center gap-1 p-1.5 rounded-xl border-2 transition-all ${
                            active
                              ? 'border-primary bg-surface-card scale-[1.03] shadow-sm'
                              : 'border-transparent bg-surface-card/60 hover:bg-surface-card opacity-80'
                          }`}
                        >
                          <img
                            src={c.image}
                            alt={c.label}
                            className="w-12 h-12 rounded-lg object-cover"
                          />
                          <span className="font-label text-[10px] text-on-surface truncate w-full text-center">
                            {c.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="submit"
                  className="mt-1 py-2 rounded-full bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg inline-flex items-center justify-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[18px]">notifications_active</span>
                  Set Reminder
                </button>
              </form>
            )}

            {/* Reminders list */}
            {sortedReminders.length === 0 ? (
              <div className="rounded-xl border border-dashed border-outline p-gutter-md text-center bg-surface/50">
                <p className="font-body text-body-md text-on-surface-muted">
                  No reminders set yet. Create one above and pick a cute sticker buddy!
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-gutter-sm">
                {sortedReminders.map((r) => {
                  const meta = getCartoonMeta(r.cartoon);
                  const doneToday = r.doneDate === today;
                  return (
                    <div
                      key={r.id}
                      className={`rounded-xl border p-gutter-sm flex items-center gap-gutter-sm transition-all ${
                        doneToday
                          ? 'bg-[#E9F3EB] border-[#9DC6A4]'
                          : r.enabled
                          ? 'bg-[#FFFDF8] border-outline-subtle'
                          : 'bg-surface/60 border-outline-subtle/60 opacity-65'
                      }`}
                    >
                      <div
                        className="w-14 h-14 rounded-xl overflow-hidden shrink-0 border border-outline-subtle/60"
                        style={{ backgroundColor: meta.bg }}
                      >
                        <img src={meta.image} alt={meta.label} className="w-full h-full object-cover" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p
                          className={`font-title text-title-md truncate ${
                            doneToday ? 'line-through text-on-surface-muted' : 'text-on-surface'
                          }`}
                        >
                          {r.title}
                        </p>
                        <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                          <span className="font-mono text-[11px] px-2 py-0.5 rounded-full bg-surface border border-outline-subtle text-on-surface">
                            {r.time}
                          </span>
                          <span className="font-label text-[11px] text-on-surface-muted capitalize">
                            {r.repeat === 'once' && r.date ? formatShortDate(r.date) : r.repeat}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => onToggleDoneToday(r.id)}
                          title={doneToday ? 'Mark undone' : 'Mark done today'}
                          className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                            doneToday
                              ? 'bg-[#B9D8BE] text-[#173624]'
                              : 'hover:bg-surface-subtle text-on-surface-muted'
                          }`}
                        >
                          <span className="material-symbols-outlined text-[18px]">
                            {doneToday ? 'check_circle' : 'radio_button_unchecked'}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleEnabled(r.id)}
                          title={r.enabled ? 'Pause reminder' : 'Resume reminder'}
                          className="w-8 h-8 rounded-full hover:bg-surface-subtle flex items-center justify-center text-on-surface-muted"
                        >
                          <span className="material-symbols-outlined text-[18px]">
                            {r.enabled ? 'notifications_active' : 'notifications_off'}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(r.id)}
                          title="Delete reminder"
                          className="w-8 h-8 rounded-full hover:bg-error/10 flex items-center justify-center text-on-surface-muted hover:text-error"
                        >
                          <span className="material-symbols-outlined text-[18px]">delete</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Browser Notification Permission */}
          {notifPerm !== 'unsupported' && notifPerm !== 'granted' && (
            <div className="rounded-xl bg-primary-container/40 border border-outline-subtle p-gutter-md flex items-center justify-between gap-gutter-sm">
              <div className="min-w-0">
                <p className="font-label text-label-lg text-on-primary-container">
                  Browser pop-up alerts
                </p>
                <p className="font-label text-label-sm text-on-primary-container/80">
                  Allow alerts to hear reminders even in another tab.
                </p>
              </div>
              <button
                type="button"
                onClick={handleRequestBrowserNotif}
                className="px-3 py-1.5 rounded-full bg-primary text-on-primary font-label text-label-sm shrink-0"
              >
                Enable
              </button>
            </div>
          )}

          {/* Daily Snapshot */}
          <div className="border-t border-outline-subtle pt-gutter-md flex flex-col gap-gutter-sm">
            <h3 className="font-title text-title-md text-on-surface">Today’s Snapshot</h3>
            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigate('tasks');
              }}
              className="text-left p-gutter-sm rounded-xl bg-surface hover:bg-surface-subtle transition-colors flex items-center justify-between"
            >
              <div>
                <p className="font-label text-label-lg text-on-surface">
                  {pendingTodayCount} {pendingTodayCount === 1 ? 'task' : 'tasks'} open today
                </p>
                <p className="font-label text-label-sm text-on-surface-muted">
                  Tap to review your list
                </p>
              </div>
              <span className="material-symbols-outlined text-primary text-[18px]">chevron_right</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigate('calendar');
              }}
              className="text-left p-gutter-sm rounded-xl bg-surface hover:bg-surface-subtle transition-colors flex items-center justify-between"
            >
              <div>
                <p className="font-label text-label-lg text-on-surface">
                  {upcomingEventsCount} upcoming {upcomingEventsCount === 1 ? 'event' : 'events'}
                </p>
                <p className="font-label text-label-sm text-on-surface-muted">
                  Starting from {formatShortDate(today)}
                </p>
              </div>
              <span className="material-symbols-outlined text-primary text-[18px]">chevron_right</span>
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
};

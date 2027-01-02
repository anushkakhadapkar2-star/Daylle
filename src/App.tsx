import { useEffect, useMemo, useRef, useState } from 'react';
import { Reminder, RouteId, Task } from './types';
import { usePlannerStore } from './store/usePlannerStore';
import { getTodayISO, REMINDER_CARTOONS } from './data/seed';
import { Layout } from './components/Layout';
import { QuickTaskModal } from './components/QuickTaskModal';
import { WidgetModal } from './components/WidgetModal';
import { DeadlineItem, ReminderPanel } from './components/ReminderPanel';
import { HomeDashboard } from './pages/HomeDashboard';
import { TaskManagement } from './pages/TaskManagement';
import { CalendarView } from './pages/CalendarView';
import { DailyHistory } from './pages/DailyHistory';
import { JournalMemories } from './pages/JournalMemories';
import { MoodTracker } from './pages/MoodTracker';
import { SeasonalThemes } from './pages/SeasonalThemes';
import { HabitsPage } from './pages/HabitsPage';
import { GoalsPage } from './pages/GoalsPage';
import { ReportsPage } from './pages/ReportsPage';
import { SettingsPage } from './pages/SettingsPage';

type ActiveToast =
  | { kind: 'reminder'; reminder: Reminder }
  | { kind: 'deadline'; task: Task; label: string; urgency: 'overdue' | 'soon'; cartoon: 'planner' | 'tea' };

function getMinutesUntilTask(task: Task, now: Date): number | null {
  if (!task.time) return null;
  const [y, m, d] = task.date.split('-').map(Number);
  const [hh, mm] = task.time.split(':').map(Number);
  if (Number.isNaN(y) || Number.isNaN(hh) || Number.isNaN(mm)) return null;
  const due = new Date(y, m - 1, d, hh, mm, 0, 0);
  return Math.round((due.getTime() - now.getTime()) / 60000);
}

export default function App() {
  const store = usePlannerStore();
  const [route, setRoute] = useState<RouteId>('home');
  const [historyDate, setHistoryDate] = useState<string | undefined>(undefined);
  const [searchQuery, setSearchQuery] = useState('');
  const [quickTaskOpen, setQuickTaskOpen] = useState(false);
  const [widgetOpen, setWidgetOpen] = useState(false);
  const [remindersOpen, setRemindersOpen] = useState(false);
  const [activeToast, setActiveToast] = useState<ActiveToast | null>(null);
  const [nowTick, setNowTick] = useState(() => Date.now());
  const firedDeadlinesRef = useRef<Set<string>>(new Set());

  const today = getTodayISO();
  const pendingTodayCount = store.state.tasks.filter(
    (t) => t.date === today && t.status !== 'completed'
  ).length;
  const upcomingEventsCount = store.state.events.filter((e) => e.date >= today).length;

  // Compute live task deadline items for Notification Panel + bell badge
  const deadlineItems = useMemo<DeadlineItem[]>(() => {
    const now = new Date(nowTick);
    const list: DeadlineItem[] = [];
    for (const task of store.state.tasks) {
      if (task.status === 'completed') continue;
      if (task.date > today) continue;

      if (task.time) {
        const mins = getMinutesUntilTask(task, now);
        if (mins === null) continue;
        if (mins < 0) {
          const hrs = Math.floor(Math.abs(mins) / 60);
          const label = hrs > 0 ? `Overdue ${hrs}h` : `Overdue ${Math.abs(mins)}m`;
          list.push({ task, minutesLeft: mins, label, urgency: 'overdue' });
        } else if (mins <= 60) {
          const label = mins === 0 ? 'Due right now' : `In ${mins} min`;
          list.push({ task, minutesLeft: mins, label, urgency: 'soon' });
        } else if (task.date === today) {
          const hrs = Math.floor(mins / 60);
          list.push({ task, minutesLeft: mins, label: `In ${hrs}h`, urgency: 'today' });
        }
      } else if (task.date < today) {
        list.push({ task, minutesLeft: -1440, label: 'Overdue', urgency: 'overdue' });
      }
    }
    return list.sort((a, b) => a.minutesLeft - b.minutesLeft);
  }, [store.state.tasks, nowTick, today]);

  const urgentDeadlinesCount = deadlineItems.filter(
    (d) => d.urgency === 'overdue' || d.urgency === 'soon'
  ).length;
  const activeRemindersToday = store.state.reminders.filter(
    (r) => r.enabled && r.doneDate !== today && (r.repeat !== 'once' || !r.date || r.date === today)
  ).length;
  const unreadCount = activeRemindersToday + urgentDeadlinesCount;

  // Check custom reminders + approaching task deadlines every 20 seconds
  useEffect(() => {
    const checkAll = () => {
      const now = new Date();
      setNowTick(now.getTime());
      const nowHHMM = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const nowISO = getTodayISO();
      const dayOfWeek = now.getDay();
      const isWeekday = dayOfWeek >= 1 && dayOfWeek <= 5;

      // 1. Custom reminders
      const dueReminder = store.state.reminders.find((r) => {
        if (!r.enabled || r.doneDate === nowISO || r.lastTriggeredDate === nowISO) return false;
        if (r.time !== nowHHMM) return false;
        if (r.repeat === 'weekdays' && !isWeekday) return false;
        if (r.repeat === 'once' && r.date && r.date !== nowISO) return false;
        return true;
      });

      if (dueReminder) {
        store.markReminderTriggered(dueReminder.id, nowISO);
        setActiveToast({ kind: 'reminder', reminder: dueReminder });
        if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
          try {
            new Notification('My Life Planner Reminder', { body: dueReminder.title });
          } catch {
            // ignore
          }
        }
        return;
      }

      // 2. Approaching / due task deadlines (1–30 min warning, and at 0 min / overdue)
      for (const task of store.state.tasks) {
        if (task.status === 'completed' || !task.time || task.date > nowISO) continue;
        const mins = getMinutesUntilTask(task, now);
        if (mins === null) continue;

        if (mins <= 0 && mins >= -120) {
          const key = `${task.id}_due_${nowISO}`;
          if (!firedDeadlinesRef.current.has(key)) {
            firedDeadlinesRef.current.add(key);
            const label = mins === 0 ? 'Deadline reached!' : `Overdue by ${Math.abs(mins)} min`;
            setActiveToast({ kind: 'deadline', task, label, urgency: 'overdue', cartoon: 'planner' });
            if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
              try {
                new Notification(`Task Deadline: ${task.title}`, { body: label });
              } catch {
                // ignore
              }
            }
            break;
          }
        } else if (mins > 0 && mins <= 30) {
          const key = `${task.id}_soon_${nowISO}`;
          if (!firedDeadlinesRef.current.has(key)) {
            firedDeadlinesRef.current.add(key);
            const label = `Coming up in ${mins} min`;
            setActiveToast({ kind: 'deadline', task, label, urgency: 'soon', cartoon: 'tea' });
            if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
              try {
                new Notification(`Deadline Soon: ${task.title}`, { body: label });
              } catch {
                // ignore
              }
            }
            break;
          }
        }
      }
    };

    checkAll();
    const id = window.setInterval(checkAll, 20000);
    return () => window.clearInterval(id);
  }, [store.state.reminders, store.state.tasks]);

  const navigate = (nextRoute: RouteId, date?: string) => {
    if (date) setHistoryDate(date);
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderPage = () => {
    switch (route) {
      case 'home':
        return (
          <HomeDashboard
            store={store}
            searchQuery={searchQuery}
            onNavigate={navigate}
            onOpenQuickTask={() => setQuickTaskOpen(true)}
          />
        );
      case 'tasks':
        return (
          <TaskManagement
            store={store}
            searchQuery={searchQuery}
            onOpenQuickTask={() => setQuickTaskOpen(true)}
          />
        );
      case 'calendar':
        return <CalendarView store={store} onNavigate={navigate} />;
      case 'history':
        return <DailyHistory store={store} initialDate={historyDate} onNavigate={navigate} />;
      case 'journal':
        return <JournalMemories store={store} searchQuery={searchQuery} />;
      case 'mood':
        return <MoodTracker store={store} />;
      case 'themes':
        return <SeasonalThemes store={store} />;
      case 'habits':
        return <HabitsPage store={store} />;
      case 'goals':
        return <GoalsPage store={store} />;
      case 'reports':
        return <ReportsPage store={store} />;
      case 'settings':
        return <SettingsPage store={store} />;
    }
  };

  const toastCartoonId = activeToast
    ? activeToast.kind === 'reminder'
      ? activeToast.reminder.cartoon
      : activeToast.cartoon
    : null;
  const toastCartoon = toastCartoonId
    ? REMINDER_CARTOONS.find((c) => c.id === toastCartoonId) || REMINDER_CARTOONS[0]
    : null;

  return (
    <Layout
      route={route}
      onNavigate={navigate}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      onOpenQuickTask={() => setQuickTaskOpen(true)}
      onOpenWidget={() => setWidgetOpen(true)}
      onOpenReminders={() => {
        setRemindersOpen(true);
        store.markNotificationsRead();
      }}
      profile={store.state.profile}
      unreadCount={unreadCount}
    >
      {renderPage()}

      <QuickTaskModal
        open={quickTaskOpen}
        onClose={() => setQuickTaskOpen(false)}
        onAdd={(task) => store.addTask(task)}
      />

      <WidgetModal open={widgetOpen} onClose={() => setWidgetOpen(false)} store={store} />

      <ReminderPanel
        open={remindersOpen}
        onClose={() => setRemindersOpen(false)}
        reminders={store.state.reminders}
        deadlineItems={deadlineItems}
        pendingTodayCount={pendingTodayCount}
        upcomingEventsCount={upcomingEventsCount}
        onCompleteTask={(id) => store.setTaskStatus(id, 'completed')}
        onAddReminder={store.addReminder}
        onToggleEnabled={store.toggleReminderEnabled}
        onToggleDoneToday={store.toggleReminderDoneToday}
        onDelete={store.deleteReminder}
        onNavigate={navigate}
      />

      {/* Live Cute Notification Pop-Up Toast (Reminders + Task Deadlines) */}
      {activeToast && toastCartoon && (
        <div
          role="alert"
          className={`fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-[60] w-[340px] max-w-[calc(100vw-2rem)] bg-[#FFFDF8] border-2 rounded-2xl shadow-2xl p-gutter-md flex items-center gap-gutter-md ${
            activeToast.kind === 'deadline' && activeToast.urgency === 'overdue'
              ? 'border-[#E9A6A1]'
              : 'border-primary/40'
          }`}
        >
          <div
            className="w-16 h-16 rounded-2xl overflow-hidden shrink-0 border border-outline-subtle"
            style={{ backgroundColor: toastCartoon.bg }}
          >
            <img
              src={toastCartoon.image}
              alt={toastCartoon.label}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-label text-[11px] uppercase tracking-wider text-primary font-semibold">
              {activeToast.kind === 'reminder'
                ? `Reminder · ${activeToast.reminder.time}`
                : `Task Deadline · ${activeToast.label}`}
            </p>
            <p className="font-headline text-title-md text-on-surface leading-snug truncate">
              {activeToast.kind === 'reminder'
                ? activeToast.reminder.title
                : activeToast.task.title}
            </p>
            <div className="flex flex-wrap items-center gap-1.5 mt-2">
              {activeToast.kind === 'reminder' ? (
                <button
                  type="button"
                  onClick={() => {
                    store.toggleReminderDoneToday(activeToast.reminder.id);
                    setActiveToast(null);
                  }}
                  className="px-3 py-1 rounded-full bg-[#B9D8BE] text-[#173624] font-label text-xs font-semibold"
                >
                  Done ✓
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      store.setTaskStatus(activeToast.task.id, 'in_progress');
                      setActiveToast(null);
                    }}
                    className="px-2.5 py-1 rounded-full bg-[#DDD0F0] text-[#2F1D4A] font-label text-[11px] font-semibold"
                  >
                    On Going
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      store.setTaskStatus(activeToast.task.id, 'completed');
                      setActiveToast(null);
                    }}
                    className="px-2.5 py-1 rounded-full bg-[#B9D8BE] text-[#173624] font-label text-[11px] font-semibold"
                  >
                    Complete ✓
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => setActiveToast(null)}
                className="px-2.5 py-1 rounded-full bg-surface text-on-surface-muted font-label text-[11px]"
              >
                Later
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}

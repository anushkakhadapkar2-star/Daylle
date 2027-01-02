import { useEffect, useState } from 'react';
import { Reminder, RouteId } from './types';
import { usePlannerStore } from './store/usePlannerStore';
import { getTodayISO, REMINDER_CARTOONS } from './data/seed';
import { Layout } from './components/Layout';
import { QuickTaskModal } from './components/QuickTaskModal';
import { WidgetModal } from './components/WidgetModal';
import { ReminderPanel } from './components/ReminderPanel';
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

export default function App() {
  const store = usePlannerStore();
  const [route, setRoute] = useState<RouteId>('home');
  const [historyDate, setHistoryDate] = useState<string | undefined>(undefined);
  const [searchQuery, setSearchQuery] = useState('');
  const [quickTaskOpen, setQuickTaskOpen] = useState(false);
  const [widgetOpen, setWidgetOpen] = useState(false);
  const [remindersOpen, setRemindersOpen] = useState(false);
  const [activeAlert, setActiveAlert] = useState<Reminder | null>(null);

  const today = getTodayISO();
  const pendingTodayCount = store.state.tasks.filter(
    (t) => t.date === today && t.status !== 'completed'
  ).length;
  const upcomingEventsCount = store.state.events.filter((e) => e.date >= today).length;
  const activeRemindersToday = store.state.reminders.filter(
    (r) => r.enabled && r.doneDate !== today && (r.repeat !== 'once' || !r.date || r.date === today)
  ).length;
  const unreadCount = activeRemindersToday;

  // Check scheduled reminders every 20 seconds
  useEffect(() => {
    const checkReminders = () => {
      const now = new Date();
      const nowHHMM = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const nowISO = getTodayISO();
      const dayOfWeek = now.getDay(); // 0=Sun..6=Sat
      const isWeekday = dayOfWeek >= 1 && dayOfWeek <= 5;

      const due = store.state.reminders.find((r) => {
        if (!r.enabled || r.doneDate === nowISO || r.lastTriggeredDate === nowISO) return false;
        if (r.time !== nowHHMM) return false;
        if (r.repeat === 'weekdays' && !isWeekday) return false;
        if (r.repeat === 'once' && r.date && r.date !== nowISO) return false;
        return true;
      });

      if (due) {
        store.markReminderTriggered(due.id, nowISO);
        setActiveAlert(due);
        if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
          try {
            new Notification('My Life Planner Reminder', {
              body: due.title,
            });
          } catch {
            // Ignore notification errors
          }
        }
      }
    };

    const id = window.setInterval(checkReminders, 20000);
    return () => window.clearInterval(id);
  }, [store.state.reminders]);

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

  const alertCartoon = activeAlert
    ? REMINDER_CARTOONS.find((c) => c.id === activeAlert.cartoon) || REMINDER_CARTOONS[0]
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
        pendingTodayCount={pendingTodayCount}
        upcomingEventsCount={upcomingEventsCount}
        onAddReminder={store.addReminder}
        onToggleEnabled={store.toggleReminderEnabled}
        onToggleDoneToday={store.toggleReminderDoneToday}
        onDelete={store.deleteReminder}
        onNavigate={navigate}
      />

      {/* Live Cute Reminder Pop-up Toast */}
      {activeAlert && alertCartoon && (
        <div
          role="alert"
          className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-[60] w-[320px] max-w-[calc(100vw-2rem)] bg-[#FFFDF8] border-2 border-primary/40 rounded-2xl shadow-2xl p-gutter-md flex items-center gap-gutter-md"
        >
          <div
            className="w-16 h-16 rounded-2xl overflow-hidden shrink-0 border border-outline-subtle"
            style={{ backgroundColor: alertCartoon.bg }}
          >
            <img
              src={alertCartoon.image}
              alt={alertCartoon.label}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-label text-[11px] uppercase tracking-wider text-primary">
              Time for your reminder · {activeAlert.time}
            </p>
            <p className="font-headline text-title-md text-on-surface leading-snug">
              {activeAlert.title}
            </p>
            <div className="flex items-center gap-2 mt-2">
              <button
                type="button"
                onClick={() => {
                  store.toggleReminderDoneToday(activeAlert.id);
                  setActiveAlert(null);
                }}
                className="px-3 py-1 rounded-full bg-[#B9D8BE] text-[#173624] font-label text-xs font-semibold"
              >
                Done ✓
              </button>
              <button
                type="button"
                onClick={() => setActiveAlert(null)}
                className="px-3 py-1 rounded-full bg-surface text-on-surface-muted font-label text-xs"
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

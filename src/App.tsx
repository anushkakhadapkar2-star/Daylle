import { useState } from 'react';
import { RouteId } from './types';
import { usePlannerStore } from './store/usePlannerStore';
import { getTodayISO } from './data/seed';
import { Layout } from './components/Layout';
import { QuickTaskModal } from './components/QuickTaskModal';
import { WidgetModal } from './components/WidgetModal';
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

  const today = getTodayISO();
  const pendingTodayCount = store.state.tasks.filter(
    (t) => t.date === today && t.status !== 'completed'
  ).length;
  const upcomingEventsCount = store.state.events.filter((e) => e.date >= today).length;
  const unreadCount = store.state.notificationsRead ? 0 : Math.min(3, Math.max(1, pendingTodayCount));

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

  return (
    <Layout
      route={route}
      onNavigate={navigate}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      onOpenQuickTask={() => setQuickTaskOpen(true)}
      onOpenWidget={() => setWidgetOpen(true)}
      profile={store.state.profile}
      unreadCount={unreadCount}
      onMarkNotificationsRead={store.markNotificationsRead}
      pendingTodayCount={pendingTodayCount}
      upcomingEventsCount={upcomingEventsCount}
    >
      {renderPage()}

      <QuickTaskModal
        open={quickTaskOpen}
        onClose={() => setQuickTaskOpen(false)}
        onAdd={(task) => store.addTask(task)}
      />

      <WidgetModal open={widgetOpen} onClose={() => setWidgetOpen(false)} store={store} />
    </Layout>
  );
}

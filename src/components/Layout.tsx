import React, { useState } from 'react';
import { RouteId, UserProfile } from '../types';
import { getTodayISO, formatShortDate } from '../data/seed';

interface LayoutProps {
  route: RouteId;
  onNavigate: (route: RouteId) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenQuickTask: () => void;
  onOpenWidget: () => void;
  profile: UserProfile;
  unreadCount: number;
  onMarkNotificationsRead: () => void;
  pendingTodayCount: number;
  upcomingEventsCount: number;
  children: React.ReactNode;
}

const PRIMARY_NAV: Array<{ id: RouteId; label: string; icon: string }> = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'tasks', label: 'My Tasks', icon: 'check_circle' },
  { id: 'calendar', label: 'Calendar', icon: 'calendar_month' },
  { id: 'history', label: 'Daily History', icon: 'history_edu' },
  { id: 'journal', label: 'My Journal', icon: 'auto_stories' },
  { id: 'mood', label: 'Mood Tracker', icon: 'mood' },
  { id: 'themes', label: 'Seasonal Themes', icon: 'celebration' },
];

const SECONDARY_NAV: Array<{ id: RouteId; label: string; icon: string }> = [
  { id: 'habits', label: 'Habits', icon: 'self_improvement' },
  { id: 'goals', label: 'Goals', icon: 'flag' },
  { id: 'reports', label: 'Reports', icon: 'insights' },
  { id: 'settings', label: 'Settings', icon: 'settings' },
];

const MOBILE_NAV: Array<{ id: RouteId; label: string; icon: string }> = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'tasks', label: 'Tasks', icon: 'check_circle' },
  { id: 'calendar', label: 'Calendar', icon: 'calendar_month' },
  { id: 'journal', label: 'Journal', icon: 'auto_stories' },
  { id: 'mood', label: 'Mood', icon: 'mood' },
];

export const Layout: React.FC<LayoutProps> = ({
  route,
  onNavigate,
  searchQuery,
  onSearchChange,
  onOpenQuickTask,
  onOpenWidget,
  profile,
  unreadCount,
  onMarkNotificationsRead,
  pendingTodayCount,
  upcomingEventsCount,
  children,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const handleToggleNotif = () => {
    setNotifOpen((prev) => !prev);
    if (!notifOpen && unreadCount > 0) {
      onMarkNotificationsRead();
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-surface text-on-surface">
      {/* Collapsible Left Sidebar */}
      <aside
        className={`hidden lg:flex lg:flex-col shrink-0 bg-surface-card border-r border-outline-subtle h-screen sticky top-0 transition-all duration-surface-enter ${
          collapsed ? 'w-[84px]' : 'w-64'
        }`}
      >
        <div className="p-gutter-lg flex items-center justify-between gap-gutter-sm border-b border-outline-subtle">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center gap-gutter-sm min-w-0 text-left"
          >
            <span className="w-9 h-9 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]">spa</span>
            </span>
            {!collapsed && (
              <span className="font-headline text-title-lg text-on-surface truncate">
                My Life Planner
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="w-8 h-8 rounded-full text-on-surface-muted hover:bg-surface-subtle flex items-center justify-center transition-colors shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]">
              {collapsed ? 'chevron_right' : 'chevron_left'}
            </span>
          </button>
        </div>

        <div className="p-gutter-md">
          <button
            type="button"
            onClick={onOpenQuickTask}
            title="Quick add task"
            className={`w-full inline-flex items-center justify-center gap-gutter-sm rounded-full bg-primary text-on-primary hover:bg-primary-hover transition-colors ${
              collapsed ? 'p-gutter-sm' : 'px-gutter-lg py-gutter-sm'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            {!collapsed && <span className="font-label text-label-lg">Quick add task</span>}
          </button>
        </div>

        <nav
          aria-label="Main navigation"
          className="flex-1 px-gutter-md pb-gutter-lg flex flex-col gap-gutter-xs overflow-y-auto"
        >
          {PRIMARY_NAV.map((item) => {
            const active = route === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                title={collapsed ? item.label : undefined}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-gutter-md px-gutter-md py-gutter-sm rounded-md transition-colors text-left ${
                  collapsed ? 'justify-center px-0' : ''
                } ${
                  active
                    ? 'bg-primary-container text-on-primary-container'
                    : 'text-on-surface-muted hover:bg-surface-subtle hover:text-on-surface'
                }`}
              >
                <span
                  className={`material-symbols-outlined text-[20px] shrink-0 ${
                    active ? 'icon-filled' : ''
                  }`}
                >
                  {item.icon}
                </span>
                {!collapsed && (
                  <span className="font-label text-label-lg truncate">{item.label}</span>
                )}
              </button>
            );
          })}

          <div className="my-gutter-sm border-t border-outline-subtle" />

          {SECONDARY_NAV.map((item) => {
            const active = route === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                title={collapsed ? item.label : undefined}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-gutter-md px-gutter-md py-gutter-sm rounded-md transition-colors text-left ${
                  collapsed ? 'justify-center px-0' : ''
                } ${
                  active
                    ? 'bg-primary-container text-on-primary-container'
                    : 'text-on-surface-muted hover:bg-surface-subtle hover:text-on-surface'
                }`}
              >
                <span
                  className={`material-symbols-outlined text-[20px] shrink-0 ${
                    active ? 'icon-filled' : ''
                  }`}
                >
                  {item.icon}
                </span>
                {!collapsed && (
                  <span className="font-label text-label-lg truncate">{item.label}</span>
                )}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => onNavigate('settings')}
          className={`p-gutter-md border-t border-outline-subtle flex items-center gap-gutter-md hover:bg-surface-subtle transition-colors text-left ${
            collapsed ? 'justify-center' : ''
          }`}
        >
          <img
            src={profile.avatarUrl}
            alt={profile.name}
            className="w-10 h-10 rounded-full object-cover border border-outline shrink-0"
          />
          {!collapsed && (
            <div className="min-w-0">
              <p className="font-label text-label-lg text-on-surface truncate">{profile.name}</p>
              <p className="font-label text-label-sm text-on-surface-muted truncate">
                {profile.edition}
              </p>
            </div>
          )}
        </button>
      </aside>

      {/* Main Content Wrapper */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-20 bg-surface/95 backdrop-blur-sm border-b border-outline-subtle px-gutter-md lg:px-gutter-xl py-gutter-md flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md flex-1 max-w-md">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="lg:hidden w-9 h-9 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center shrink-0"
              aria-label="Home"
            >
              <span className="material-symbols-outlined text-[20px]">spa</span>
            </button>
            <div className="relative flex-1 flex items-center">
              <span
                aria-hidden="true"
                className="material-symbols-outlined text-on-surface-muted text-[18px] absolute left-3 pointer-events-none"
              >
                search
              </span>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search tasks, memories, or dates..."
                aria-label="Search tasks, memories, or dates"
                className="w-full pl-10 pr-gutter-md py-gutter-sm rounded-full bg-surface-card border border-outline-subtle text-on-surface placeholder:text-on-surface-muted font-body text-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
              />
            </div>
          </div>

          <div className="flex items-center gap-gutter-sm sm:gap-gutter-md relative">
            <button
              type="button"
              onClick={onOpenWidget}
              title="Open compact planner widget"
              className="hidden sm:inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full bg-surface-card border border-outline-subtle text-on-surface hover:bg-surface-subtle transition-colors font-label text-label-sm"
            >
              <span className="material-symbols-outlined text-[16px]">widgets</span>
              <span>Widget</span>
            </button>

            <button
              type="button"
              onClick={onOpenQuickTask}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full bg-primary text-on-primary"
              aria-label="Quick add task"
            >
              <span className="material-symbols-outlined text-[20px]">add</span>
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={handleToggleNotif}
                aria-label={`Notifications, ${unreadCount} unread`}
                className="relative inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-card border border-outline-subtle text-on-surface hover:bg-surface-subtle transition-colors"
              >
                <span className="material-symbols-outlined text-[20px]">notifications</span>
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 inline-flex items-center justify-center min-w-[20px] h-[20px] px-1 rounded-full bg-primary text-on-primary font-label text-[11px] tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-surface-card border border-outline-subtle rounded-xl shadow-lg p-gutter-md z-40">
                  <div className="flex items-center justify-between mb-gutter-sm">
                    <h3 className="font-headline text-title-lg text-on-surface">Gentle Reminders</h3>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-on-surface-muted hover:text-on-surface"
                      aria-label="Close notifications"
                    >
                      <span className="material-symbols-outlined text-[18px]">close</span>
                    </button>
                  </div>
                  <div className="flex flex-col gap-gutter-sm text-body-md">
                    <button
                      type="button"
                      onClick={() => {
                        setNotifOpen(false);
                        onNavigate('tasks');
                      }}
                      className="text-left p-gutter-sm rounded-lg bg-surface hover:bg-surface-subtle transition-colors"
                    >
                      <p className="font-label text-label-lg text-on-surface">
                        {pendingTodayCount} {pendingTodayCount === 1 ? 'task' : 'tasks'} left today
                      </p>
                      <p className="font-label text-label-sm text-on-surface-muted">
                        Take it one calm step at a time.
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setNotifOpen(false);
                        onNavigate('calendar');
                      }}
                      className="text-left p-gutter-sm rounded-lg bg-surface hover:bg-surface-subtle transition-colors"
                    >
                      <p className="font-label text-label-lg text-on-surface">
                        {upcomingEventsCount} upcoming {upcomingEventsCount === 1 ? 'event' : 'events'}
                      </p>
                      <p className="font-label text-label-sm text-on-surface-muted">
                        Starting from {formatShortDate(getTodayISO())}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setNotifOpen(false);
                        onNavigate('journal');
                      }}
                      className="text-left p-gutter-sm rounded-lg bg-primary-container/60 hover:bg-primary-container transition-colors"
                    >
                      <p className="font-label text-label-lg text-on-primary-container">
                        Evening reflection ready
                      </p>
                      <p className="font-label text-label-sm text-on-primary-container/80">
                        Write a quick note about today’s favorite moment.
                      </p>
                    </button>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => onNavigate('settings')}
              className="hidden sm:flex items-center gap-gutter-sm"
              aria-label="Open profile and settings"
            >
              <img
                src={profile.avatarUrl}
                alt={profile.name}
                className="w-9 h-9 rounded-full object-cover border border-outline"
              />
            </button>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-gutter-md lg:p-gutter-xl max-w-7xl w-full mx-auto pb-24 lg:pb-gutter-xl">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-surface-card border-t border-outline-subtle px-gutter-sm py-gutter-xs flex items-center justify-around"
      >
        {MOBILE_NAV.map((item) => {
          const active = route === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`flex flex-col items-center gap-0.5 px-gutter-sm py-1.5 rounded-md transition-colors ${
                active ? 'text-primary' : 'text-on-surface-muted'
              }`}
            >
              <span
                className={`material-symbols-outlined text-[22px] ${active ? 'icon-filled' : ''}`}
              >
                {item.icon}
              </span>
              <span className="font-label text-[11px]">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};

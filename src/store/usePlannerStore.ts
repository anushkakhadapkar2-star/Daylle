import { useEffect, useState } from 'react';
import {
  CalendarEvent,
  Goal,
  Habit,
  JournalEntry,
  MoodType,
  PlannerState,
  Reminder,
  SeasonalThemeId,
  Task,
  TaskStatus,
  UserProfile,
} from '../types';
import { createEmptyState, getTodayISO } from '../data/seed';

const STORAGE_KEY = 'daylle_my_life_planner_2027_v2';

function loadState(): PlannerState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyState();
    const parsed = JSON.parse(raw) as PlannerState;
    if (!parsed || !Array.isArray(parsed.tasks)) return createEmptyState();
    return {
      ...parsed,
      reminders: Array.isArray(parsed.reminders) ? parsed.reminders : [],
    };
  } catch {
    return createEmptyState();
  }
}

export function usePlannerStore() {
  const [state, setState] = useState<PlannerState>(loadState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    if (state.theme === 'blush') {
      document.documentElement.removeAttribute('data-theme');
    } else {
      document.documentElement.setAttribute('data-theme', state.theme);
    }
  }, [state.theme]);

  const uid = (prefix: string) => `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

  // Tasks
  const addTask = (input: Omit<Task, 'id' | 'createdAt'>) => {
    setState((s) => ({
      ...s,
      tasks: [{ ...input, id: uid('t'), createdAt: getTodayISO() }, ...s.tasks],
    }));
  };

  const updateTask = (id: string, patch: Partial<Task>) => {
    setState((s) => ({
      ...s,
      tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    }));
  };

  const setTaskStatus = (id: string, status: TaskStatus) => {
    setState((s) => ({
      ...s,
      tasks: s.tasks.map((t) =>
        t.id === id
          ? {
              ...t,
              status,
              completedAt: status === 'completed' ? new Date().toISOString() : undefined,
            }
          : t
      ),
    }));
  };

  const toggleTask = (id: string) => {
    setState((s) => ({
      ...s,
      tasks: s.tasks.map((t) => {
        if (t.id !== id) return t;
        // Cycle: Start (pending) -> On Going (in_progress) -> Complete (completed) -> Start (pending)
        let next: TaskStatus = 'in_progress';
        if (t.status === 'pending') next = 'in_progress';
        else if (t.status === 'in_progress' || t.status === 'almost_done') next = 'completed';
        else next = 'pending';
        return {
          ...t,
          status: next,
          completedAt: next === 'completed' ? new Date().toISOString() : undefined,
        };
      }),
    }));
  };

  const deleteTask = (id: string) => {
    setState((s) => ({ ...s, tasks: s.tasks.filter((t) => t.id !== id) }));
  };

  // Mood
  const setMood = (date: string, mood: MoodType, note?: string, tags?: string[], energy?: number) => {
    setState((s) => {
      const existing = s.moods[date];
      return {
        ...s,
        moods: {
          ...s.moods,
          [date]: {
            date,
            mood,
            note: note !== undefined ? note : existing?.note,
            tags: tags !== undefined ? tags : existing?.tags ?? [],
            energy: energy !== undefined ? energy : existing?.energy ?? 4,
          },
        },
      };
    });
  };

  // Journal
  const addJournalEntry = (input: Omit<JournalEntry, 'id' | 'createdAt'>) => {
    setState((s) => ({
      ...s,
      journal: [{ ...input, id: uid('j'), createdAt: getTodayISO() }, ...s.journal],
    }));
  };

  const toggleJournalFavorite = (id: string) => {
    setState((s) => ({
      ...s,
      journal: s.journal.map((j) => (j.id === id ? { ...j, isFavorite: !j.isFavorite } : j)),
    }));
  };

  const deleteJournalEntry = (id: string) => {
    setState((s) => ({ ...s, journal: s.journal.filter((j) => j.id !== id) }));
  };

  // Events
  const addEvent = (input: Omit<CalendarEvent, 'id'>) => {
    setState((s) => ({ ...s, events: [...s.events, { ...input, id: uid('e') }] }));
  };

  const deleteEvent = (id: string) => {
    setState((s) => ({ ...s, events: s.events.filter((e) => e.id !== id) }));
  };

  // Habits
  const addHabit = (input: Omit<Habit, 'id' | 'completedDates' | 'createdAt'>) => {
    setState((s) => ({
      ...s,
      habits: [
        ...s.habits,
        { ...input, id: uid('h'), completedDates: [], createdAt: getTodayISO() },
      ],
    }));
  };

  const toggleHabitDate = (id: string, date: string) => {
    setState((s) => ({
      ...s,
      habits: s.habits.map((h) => {
        if (h.id !== id) return h;
        const exists = h.completedDates.includes(date);
        return {
          ...h,
          completedDates: exists
            ? h.completedDates.filter((d) => d !== date)
            : [...h.completedDates, date],
        };
      }),
    }));
  };

  const deleteHabit = (id: string) => {
    setState((s) => ({ ...s, habits: s.habits.filter((h) => h.id !== id) }));
  };

  // Goals
  const addGoal = (input: Omit<Goal, 'id' | 'createdAt'>) => {
    setState((s) => ({
      ...s,
      goals: [{ ...input, id: uid('g'), createdAt: getTodayISO() }, ...s.goals],
    }));
  };

  const toggleMilestone = (goalId: string, milestoneId: string) => {
    setState((s) => ({
      ...s,
      goals: s.goals.map((g) =>
        g.id !== goalId
          ? g
          : {
              ...g,
              milestones: g.milestones.map((m) =>
                m.id === milestoneId ? { ...m, done: !m.done } : m
              ),
            }
      ),
    }));
  };

  const addMilestone = (goalId: string, title: string) => {
    setState((s) => ({
      ...s,
      goals: s.goals.map((g) =>
        g.id !== goalId
          ? g
          : {
              ...g,
              milestones: [...g.milestones, { id: uid('m'), title, done: false }],
            }
      ),
    }));
  };

  const deleteGoal = (id: string) => {
    setState((s) => ({ ...s, goals: s.goals.filter((g) => g.id !== id) }));
  };

  // Notes
  const addNote = (text: string) => {
    if (!text.trim()) return;
    setState((s) => ({
      ...s,
      notes: [{ id: uid('n'), text: text.trim(), updatedAt: getTodayISO() }, ...s.notes],
    }));
  };

  const deleteNote = (id: string) => {
    setState((s) => ({ ...s, notes: s.notes.filter((n) => n.id !== id) }));
  };

  // Reminders
  const addReminder = (
    input: Omit<Reminder, 'id' | 'createdAt' | 'lastTriggeredDate' | 'doneDate'>
  ) => {
    setState((s) => ({
      ...s,
      reminders: [
        { ...input, id: uid('r'), createdAt: getTodayISO() },
        ...s.reminders,
      ],
      notificationsRead: false,
    }));
  };

  const toggleReminderEnabled = (id: string) => {
    setState((s) => ({
      ...s,
      reminders: s.reminders.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)),
    }));
  };

  const toggleReminderDoneToday = (id: string) => {
    const today = getTodayISO();
    setState((s) => ({
      ...s,
      reminders: s.reminders.map((r) =>
        r.id === id ? { ...r, doneDate: r.doneDate === today ? undefined : today } : r
      ),
    }));
  };

  const markReminderTriggered = (id: string, date: string) => {
    setState((s) => ({
      ...s,
      reminders: s.reminders.map((r) =>
        r.id === id ? { ...r, lastTriggeredDate: date } : r
      ),
    }));
  };

  const deleteReminder = (id: string) => {
    setState((s) => ({
      ...s,
      reminders: s.reminders.filter((r) => r.id !== id),
    }));
  };

  // Theme & Profile
  const setTheme = (theme: SeasonalThemeId) => {
    setState((s) => ({ ...s, theme }));
  };

  const updateProfile = (patch: Partial<UserProfile>) => {
    setState((s) => ({ ...s, profile: { ...s.profile, ...patch } }));
  };

  const markNotificationsRead = () => {
    setState((s) => ({ ...s, notificationsRead: true }));
  };

  const exportData = (): string => JSON.stringify(state, null, 2);

  const importData = (jsonStr: string): boolean => {
    try {
      const parsed = JSON.parse(jsonStr) as PlannerState;
      if (!parsed || !Array.isArray(parsed.tasks)) return false;
      setState(parsed);
      return true;
    } catch {
      return false;
    }
  };

  const clearAllData = () => {
    setState(createEmptyState());
  };

  return {
    state,
    addTask,
    updateTask,
    setTaskStatus,
    toggleTask,
    deleteTask,
    setMood,
    addJournalEntry,
    toggleJournalFavorite,
    deleteJournalEntry,
    addEvent,
    deleteEvent,
    addHabit,
    toggleHabitDate,
    deleteHabit,
    addGoal,
    toggleMilestone,
    addMilestone,
    deleteGoal,
    addNote,
    deleteNote,
    addReminder,
    toggleReminderEnabled,
    toggleReminderDoneToday,
    markReminderTriggered,
    deleteReminder,
    setTheme,
    updateProfile,
    markNotificationsRead,
    exportData,
    importData,
    clearAllData,
  };
}

export type PlannerStore = ReturnType<typeof usePlannerStore>;

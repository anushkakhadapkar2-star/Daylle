export type RouteId =
  | 'home'
  | 'tasks'
  | 'calendar'
  | 'history'
  | 'journal'
  | 'mood'
  | 'themes'
  | 'habits'
  | 'goals'
  | 'reports'
  | 'settings';

export type TaskStatus = 'pending' | 'in_progress' | 'almost_done' | 'completed';
export type TaskPriority = 'low' | 'medium' | 'high';
export type TaskCategory = 'Personal' | 'Wellness' | 'Work' | 'Home' | 'Social' | 'Creative';

export interface Task {
  id: string;
  title: string;
  description?: string;
  date: string; // YYYY-MM-DD
  time?: string; // e.g. "09:00"
  category: TaskCategory;
  priority: TaskPriority;
  status: TaskStatus;
  completedAt?: string;
  createdAt: string;
}

export type MoodType = 'best' | 'good' | 'neutral' | 'low' | 'tough';

export interface MoodEntry {
  date: string; // YYYY-MM-DD
  mood: MoodType;
  note?: string;
  tags: string[];
  energy: number; // 1-5
}

export interface JournalEntry {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  content: string;
  mood: MoodType;
  tags: string[];
  imageUrl?: string;
  location?: string;
  isFavorite?: boolean;
  createdAt: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  time?: string;
  category: 'Festival' | 'Birthday' | 'Appointment' | 'Milestone' | 'Personal';
  description?: string;
}

export interface Habit {
  id: string;
  title: string;
  icon: string;
  category: TaskCategory;
  targetDaysPerWeek: number;
  completedDates: string[]; // YYYY-MM-DD[]
  createdAt: string;
}

export interface GoalMilestone {
  id: string;
  title: string;
  done: boolean;
}

export interface Goal {
  id: string;
  title: string;
  description: string;
  category: TaskCategory;
  targetDate: string; // YYYY-MM-DD
  milestones: GoalMilestone[];
  createdAt: string;
}

export interface QuickNote {
  id: string;
  text: string;
  updatedAt: string;
}

export type SeasonalThemeId = 'blush' | 'winter' | 'spring' | 'autumn' | 'diwali' | 'summer';

export interface UserProfile {
  name: string;
  edition: string;
  greetingQuote: string;
  avatarUrl: string;
}

export type ReminderCartoonId = 'tea' | 'planner' | 'water' | 'star';
export type ReminderRepeat = 'daily' | 'weekdays' | 'once';

export interface Reminder {
  id: string;
  title: string;
  time: string; // HH:MM
  date?: string; // YYYY-MM-DD when repeat === 'once'
  repeat: ReminderRepeat;
  cartoon: ReminderCartoonId;
  enabled: boolean;
  lastTriggeredDate?: string; // YYYY-MM-DD
  doneDate?: string; // YYYY-MM-DD
  createdAt: string;
}

export interface PlannerState {
  profile: UserProfile;
  theme: SeasonalThemeId;
  tasks: Task[];
  moods: Record<string, MoodEntry>;
  journal: JournalEntry[];
  events: CalendarEvent[];
  habits: Habit[];
  goals: Goal[];
  notes: QuickNote[];
  reminders: Reminder[];
  notificationsRead: boolean;
}

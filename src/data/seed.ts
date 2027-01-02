import { MoodType, PlannerState, ReminderCartoonId, SeasonalThemeId } from '../types';

export const PLANNER_START_DATE = '2027-01-01';

export const REMINDER_CARTOONS: Array<{
  id: ReminderCartoonId;
  label: string;
  image: string;
  bg: string;
}> = [
  { id: 'planner', label: 'Planner Pal', image: '/images/cartoon_planner.jpg', bg: '#F7E3E7' },
  { id: 'tea', label: 'Cozy Tea', image: '/images/cartoon_tea.jpg', bg: '#F7EEDB' },
  { id: 'water', label: 'Hydrate Drop', image: '/images/cartoon_water.jpg', bg: '#E3EEF7' },
  { id: 'star', label: 'Night Star', image: '/images/cartoon_star.jpg', bg: '#ECE4F7' },
];

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function offsetDateISO(baseISO: string, days: number): string {
  const [y, m, d] = baseISO.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
}

export function formatLongDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function formatShortDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export const MOOD_META: Record<
  MoodType,
  { label: string; shortLabel: string; icon: string; color: string; score: number }
> = {
  best: {
    label: 'Best Day',
    shortLabel: 'Best',
    icon: 'sentiment_very_satisfied',
    color: '#B9D8BE',
    score: 5,
  },
  good: {
    label: 'Good Day',
    shortLabel: 'Good',
    icon: 'sentiment_satisfied',
    color: '#BBD4F0',
    score: 4,
  },
  neutral: {
    label: 'Calm & Neutral',
    shortLabel: 'Okay',
    icon: 'sentiment_neutral',
    color: '#F4D77D',
    score: 3,
  },
  low: {
    label: 'A Bit Low',
    shortLabel: 'Low',
    icon: 'sentiment_dissatisfied',
    color: '#EBCAD1',
    score: 2,
  },
  tough: {
    label: 'Tough Day',
    shortLabel: 'Tough',
    icon: 'sentiment_very_dissatisfied',
    color: '#E9A6A1',
    score: 1,
  },
};

export const SEASONAL_THEMES: Array<{
  id: SeasonalThemeId;
  name: string;
  subtitle: string;
  swatch: string;
  container: string;
  icon: string;
  months: string;
  banner: string;
}> = [
  {
    id: 'blush',
    name: 'Editorial Blush',
    subtitle: 'Signature warm linen & dusty rose',
    swatch: '#653A46',
    container: '#EBCAD1',
    icon: 'spa',
    months: 'All Year',
    banner: '/images/home_welcome_morning.jpg',
  },
  {
    id: 'winter',
    name: 'Winter & Christmas',
    subtitle: 'Frosty slate blue & quiet snowlight',
    swatch: '#3B5568',
    container: '#D8E5EE',
    icon: 'ac_unit',
    months: 'Dec – Feb',
    banner: '/images/memory_winter_lights.jpg',
  },
  {
    id: 'spring',
    name: 'Spring Blossom',
    subtitle: 'Fresh sage garden & soft sunlight',
    swatch: '#5E6D50',
    container: '#E3EBD8',
    icon: 'local_florist',
    months: 'Mar – May',
    banner: '/images/journal_picnic_park.jpg',
  },
  {
    id: 'summer',
    name: 'Summer Breeze',
    subtitle: 'Seafoam glass & sunlit mornings',
    swatch: '#3B6F75',
    container: '#D7ECEE',
    icon: 'wb_sunny',
    months: 'Jun – Aug',
    banner: '/images/journal_coffee_morning.jpg',
  },
  {
    id: 'autumn',
    name: 'Autumn Harvest',
    subtitle: 'Cinnamon terracotta & amber leaves',
    swatch: '#8A4B2D',
    container: '#F0D7C7',
    icon: 'eco',
    months: 'Sep – Nov',
    banner: '/images/journal_family_dinner.jpg',
  },
  {
    id: 'diwali',
    name: 'Diwali & Festive Lights',
    subtitle: 'Warm gold, sandalwood & marigold glow',
    swatch: '#8B5A2B',
    container: '#F6E3BE',
    icon: 'celebration',
    months: 'Festival Edition',
    banner: '/images/journal_christmas_market.jpg',
  },
];

export function createEmptyState(): PlannerState {
  return {
    profile: {
      name: 'Friend',
      edition: '2027 Edition',
      greetingQuote: '“A fresh year — start gently on January 1, 2027 and build one calm day at a time.”',
      avatarUrl: '/images/user_avatar.jpg',
    },
    theme: 'blush',
    tasks: [],
    moods: {},
    journal: [],
    events: [],
    habits: [],
    goals: [],
    notes: [],
    reminders: [],
    notificationsRead: false,
  };
}

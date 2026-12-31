import { MoodType, PlannerState, SeasonalThemeId } from '../types';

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

export function createSeedState(): PlannerState {
  const today = getTodayISO();
  const d = (offset: number) => offsetDateISO(today, offset);

  return {
    profile: {
      name: 'Elena',
      edition: 'Mindful Edition',
      greetingQuote:
        '“Collect moments, not things — let today’s quiet rituals carry you gently forward.”',
      avatarUrl: '/images/user_avatar.jpg',
    },
    theme: 'blush',
    tasks: [
      {
        id: 't1',
        title: 'Morning gratitude & tea ritual',
        description: 'Sit by the window with chamomile tea and write 3 quiet wins.',
        date: today,
        time: '07:30',
        category: 'Wellness',
        priority: 'medium',
        status: 'completed',
        completedAt: new Date().toISOString(),
        createdAt: d(-1),
      },
      {
        id: 't2',
        title: 'Pick up fresh eucalyptus & cream tapers',
        description: 'Stop by the corner florist before 4 PM for the dinner table.',
        date: today,
        time: '11:00',
        category: 'Home',
        priority: 'medium',
        status: 'completed',
        completedAt: new Date().toISOString(),
        createdAt: d(-1),
      },
      {
        id: 't3',
        title: 'Review monthly budget & savings goals',
        description: 'Close out December expenses and set January envelopes.',
        date: today,
        time: '13:30',
        category: 'Work',
        priority: 'high',
        status: 'completed',
        completedAt: new Date().toISOString(),
        createdAt: d(-2),
      },
      {
        id: 't4',
        title: '20-minute golden hour walk',
        description: 'No podcasts, just fresh air around the park loop.',
        date: today,
        time: '17:00',
        category: 'Wellness',
        priority: 'low',
        status: 'completed',
        completedAt: new Date().toISOString(),
        createdAt: today,
      },
      {
        id: 't5',
        title: 'Write 2026 year-in-review letter',
        description: 'Capture favorite memories, lessons learned, and 3 intentions for 2027.',
        date: today,
        time: '18:30',
        category: 'Creative',
        priority: 'high',
        status: 'in_progress',
        createdAt: d(-2),
      },
      {
        id: 't6',
        title: 'Set out New Year’s Eve linen table',
        description: 'Iron napkins, chill sparkling cider, and arrange candleholders.',
        date: today,
        time: '19:30',
        category: 'Home',
        priority: 'medium',
        status: 'almost_done',
        createdAt: today,
      },
      {
        id: 't7',
        title: 'Wrap Maya’s birthday gift',
        description: 'Use kraft paper, pressed lavender sprig, and handwritten tag.',
        date: d(2),
        time: '15:00',
        category: 'Social',
        priority: 'medium',
        status: 'pending',
        createdAt: today,
      },
      {
        id: 't8',
        title: 'Plan January reading list',
        description: 'Pick two cozy novels and one nonfiction book for the nightstand.',
        date: d(1),
        time: '10:00',
        category: 'Creative',
        priority: 'low',
        status: 'pending',
        createdAt: today,
      },
      {
        id: 't9',
        title: 'Book Kyoto ryokan airport transfer',
        description: 'Confirm arrival flight number and luggage forwarding option.',
        date: d(4),
        time: '14:00',
        category: 'Personal',
        priority: 'high',
        status: 'pending',
        createdAt: d(-1),
      },
      {
        id: 't10',
        title: 'Back up December Polaroid scans',
        description: 'Upload full-res folder to cloud archive and print favorites.',
        date: d(-1),
        category: 'Creative',
        priority: 'low',
        status: 'completed',
        completedAt: d(-1),
        createdAt: d(-3),
      },
      {
        id: 't11',
        title: 'Send holiday thank-you postcards',
        description: 'Four cards stamped and dropped at the mailbox.',
        date: d(-3),
        category: 'Social',
        priority: 'medium',
        status: 'completed',
        completedAt: d(-3),
        createdAt: d(-5),
      },
      {
        id: 't12',
        title: 'Deep clean desk & refresh planner binder',
        description: 'Archive old inserts and add fresh January tabs.',
        date: d(-7),
        category: 'Home',
        priority: 'medium',
        status: 'completed',
        completedAt: d(-7),
        createdAt: d(-8),
      },
    ],
    moods: {
      [today]: {
        date: today,
        mood: 'best',
        note: 'Feeling deeply grateful and excited for a calm fresh start tomorrow.',
        tags: ['Grateful', 'Peaceful', 'Inspired'],
        energy: 5,
      },
      [d(-1)]: { date: d(-1), mood: 'good', tags: ['Cozy', 'Focused'], energy: 4 },
      [d(-2)]: { date: d(-2), mood: 'good', tags: ['Productive', 'Calm'], energy: 4 },
      [d(-3)]: { date: d(-3), mood: 'neutral', tags: ['Restful'], energy: 3 },
      [d(-4)]: { date: d(-4), mood: 'best', tags: ['Joyful', 'Connected'], energy: 5 },
      [d(-5)]: { date: d(-5), mood: 'good', tags: ['Warm', 'Creative'], energy: 4 },
      [d(-6)]: { date: d(-6), mood: 'best', tags: ['Celebratory', 'Grateful'], energy: 5 },
      [d(-7)]: {
        date: d(-7),
        mood: 'best',
        note: 'Candlelit dinner with family — laughter lasted past midnight.',
        tags: ['Loved', 'Grateful', 'Warm'],
        energy: 5,
      },
      [d(-8)]: { date: d(-8), mood: 'good', tags: ['Excited', 'Cozy'], energy: 4 },
      [d(-9)]: { date: d(-9), mood: 'low', note: 'Short rainstorm kept me indoors all afternoon.', tags: ['Tired'], energy: 2 },
      [d(-10)]: { date: d(-10), mood: 'neutral', tags: ['Steady'], energy: 3 },
      [d(-11)]: { date: d(-11), mood: 'good', tags: ['Creative', 'Inspired'], energy: 4 },
      [d(-12)]: { date: d(-12), mood: 'best', tags: ['Joyful', 'Sunny'], energy: 5 },
      [d(-13)]: { date: d(-13), mood: 'good', tags: ['Balanced'], energy: 4 },
    },
    journal: [
      {
        id: 'j1',
        date: today,
        title: 'Quiet Pages & Garden Roses',
        content:
          'Woke up before the city stirred. The house smelled of cinnamon tea and eucalyptus. Writing down the small memories from this year reminded me how much beauty lived in ordinary Tuesday mornings.',
        mood: 'best',
        tags: ['Morning Ritual', 'Gratitude', 'Year End'],
        imageUrl: '/images/journal_coffee_morning.jpg',
        location: 'Home Studio',
        isFavorite: true,
        createdAt: today,
      },
      {
        id: 'j2',
        date: d(-7),
        title: 'Candlelit Christmas Table',
        content:
          'We set the long oak table with beeswax tapers, fresh rosemary sprigs, and handmade ceramic plates. Nobody looked at their phones for four whole hours — just stories, warm bread, and soft jazz.',
        mood: 'best',
        tags: ['Family', 'Celebration', 'Holiday'],
        imageUrl: '/images/journal_family_dinner.jpg',
        location: 'Dining Room',
        isFavorite: true,
        createdAt: d(-7),
      },
      {
        id: 'j3',
        date: d(-10),
        title: 'Lanterns at the Winter Market',
        content:
          'Strolled under paper lanterns holding hot spiced cider while snowflakes settled on our wool coats. Bought a tiny hand-thrown mug that feels just right for morning espresso.',
        mood: 'good',
        tags: ['Winter', 'Outing', 'Memory'],
        imageUrl: '/images/journal_christmas_market.jpg',
        location: 'Old Town Square',
        isFavorite: false,
        createdAt: d(-10),
      },
      {
        id: 'j4',
        date: d(-14),
        title: 'Winter Sun Picnic',
        content:
          'A surprise clear afternoon so we grabbed a woven blanket, figs, and a paperback and sat under the cypress trees. Sometimes the simplest plans restore the most energy.',
        mood: 'best',
        tags: ['Nature', 'Slow Living'],
        imageUrl: '/images/journal_picnic_park.jpg',
        location: 'Botanical Park',
        isFavorite: false,
        createdAt: d(-14),
      },
    ],
    events: [
      {
        id: 'e1',
        title: 'New Year’s Eve Quiet Celebration',
        date: today,
        time: '20:00',
        category: 'Festival',
        description: 'Candlelit dinner, reflections, and midnight toast.',
      },
      {
        id: 'e2',
        title: 'New Year’s Day — First Morning Walk',
        date: d(1),
        time: '09:00',
        category: 'Milestone',
        description: 'Start the year gently outdoors with a fresh notebook.',
      },
      {
        id: 'e3',
        title: 'Maya’s Birthday Dinner',
        date: d(3),
        time: '19:00',
        category: 'Birthday',
        description: 'Reservation at the garden bistro downtown.',
      },
      {
        id: 'e4',
        title: 'Dental Checkup',
        date: d(6),
        time: '11:30',
        category: 'Appointment',
      },
      {
        id: 'e5',
        title: 'Christmas Eve Family Dinner',
        date: d(-7),
        time: '18:30',
        category: 'Festival',
        description: 'Annual family gathering by the fireplace.',
      },
      {
        id: 'e6',
        title: 'Monthly Intention Reset',
        date: d(10),
        time: '08:30',
        category: 'Personal',
      },
    ],
    habits: [
      {
        id: 'h1',
        title: 'Morning Tea & Gratitude',
        icon: 'local_cafe',
        category: 'Wellness',
        targetDaysPerWeek: 7,
        completedDates: [today, d(-1), d(-2), d(-3), d(-4), d(-5), d(-6)],
        createdAt: d(-14),
      },
      {
        id: 'h2',
        title: '20-Min Mindful Walk',
        icon: 'directions_walk',
        category: 'Wellness',
        targetDaysPerWeek: 5,
        completedDates: [today, d(-1), d(-3), d(-4), d(-6)],
        createdAt: d(-14),
      },
      {
        id: 'h3',
        title: 'Read 20 Pages Before Bed',
        icon: 'menu_book',
        category: 'Creative',
        targetDaysPerWeek: 6,
        completedDates: [d(-1), d(-2), d(-4), d(-5), d(-7)],
        createdAt: d(-14),
      },
      {
        id: 'h4',
        title: 'Drink 8 Glasses of Water',
        icon: 'water_drop',
        category: 'Wellness',
        targetDaysPerWeek: 7,
        completedDates: [today, d(-2), d(-3), d(-5), d(-6)],
        createdAt: d(-14),
      },
      {
        id: 'h5',
        title: 'Evening Journal Check-In',
        icon: 'edit_note',
        category: 'Personal',
        targetDaysPerWeek: 5,
        completedDates: [today, d(-1), d(-4), d(-7)],
        createdAt: d(-14),
      },
    ],
    goals: [
      {
        id: 'g1',
        title: 'Build a Calm Morning Routine',
        description: 'Wake up without scrolling for 30 days and keep mornings screen-free.',
        category: 'Wellness',
        targetDate: d(30),
        milestones: [
          { id: 'm1', title: 'Keep phone charging outside bedroom', done: true },
          { id: 'm2', title: 'Set up tea & journal corner', done: true },
          { id: 'm3', title: 'Complete 14-day morning streak', done: false },
          { id: 'm4', title: 'Complete full 30-day streak', done: false },
        ],
        createdAt: d(-10),
      },
      {
        id: 'g2',
        title: 'Read 12 Inspiring Books in 2027',
        description: 'One thoughtful book every month across fiction, design, and wellness.',
        category: 'Creative',
        targetDate: d(365),
        milestones: [
          { id: 'm5', title: 'Curate first 4-book reading list', done: true },
          { id: 'm6', title: 'Finish January selection', done: false },
          { id: 'm7', title: 'Hit halfway mark (6 books)', done: false },
        ],
        createdAt: d(-5),
      },
      {
        id: 'g3',
        title: 'Refresh Home Sanctuary',
        description: 'Declutter each room gently and bring in warmer natural light & plants.',
        category: 'Home',
        targetDate: d(45),
        milestones: [
          { id: 'm8', title: 'Organize desk & stationery', done: true },
          { id: 'm9', title: 'Donate unused winter coats', done: false },
          { id: 'm10', title: 'Add shelving for books & ceramics', done: false },
        ],
        createdAt: d(-12),
      },
    ],
    notes: [
      {
        id: 'n1',
        text: 'Pick up cinnamon sticks, fresh oranges, and sparkling cider for tonight.',
        updatedAt: today,
      },
      {
        id: 'n2',
        text: 'Word of the year idea: “Steady” — calm focus over frantic rushing.',
        updatedAt: d(-1),
      },
    ],
    notificationsRead: false,
  };
}

import React, { useState } from 'react';
import { PlannerStore } from '../store/usePlannerStore';
import { MoodType } from '../types';
import { formatLongDate, getTodayISO, MOOD_META } from '../data/seed';

interface JournalMemoriesProps {
  store: PlannerStore;
  searchQuery: string;
}

const PRESET_PHOTOS = [
  { label: 'Morning Linen', url: '/images/journal_coffee_morning.jpg' },
  { label: 'Family Table', url: '/images/journal_family_dinner.jpg' },
  { label: 'Winter Market', url: '/images/journal_christmas_market.jpg' },
  { label: 'Park Picnic', url: '/images/journal_picnic_park.jpg' },
  { label: 'Winter Lights', url: '/images/memory_winter_lights.jpg' },
];

export const JournalMemories: React.FC<JournalMemoriesProps> = ({ store, searchQuery }) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [location, setLocation] = useState('');
  const [tagsInput, setTagsInput] = useState('Gratitude');
  const [mood, setMood] = useState<MoodType>('best');
  const [imageUrl, setImageUrl] = useState<string>(PRESET_PHOTOS[0].url);
  const [date, setDate] = useState(getTodayISO());

  const q = searchQuery.trim().toLowerCase();
  const entries = store.state.journal
    .filter((j) => !onlyFavorites || j.isFavorite)
    .filter(
      (j) =>
        !q ||
        j.title.toLowerCase().includes(q) ||
        j.content.toLowerCase().includes(q) ||
        j.tags.some((t) => t.toLowerCase().includes(q))
    );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    store.addJournalEntry({
      date,
      title: title.trim(),
      content: content.trim(),
      mood,
      location: location.trim() || undefined,
      tags: tagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      imageUrl: imageUrl || undefined,
      isFavorite: false,
    });
    setTitle('');
    setContent('');
    setLocation('');
    setModalOpen(false);
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
        <div>
          <p className="font-label text-label-sm text-primary uppercase tracking-wider">
            Memories & Reflections
          </p>
          <h1 className="font-headline text-display-lg-mobile lg:text-headline-lg text-on-surface">
            Personal Journal & Scrapbook
          </h1>
        </div>
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => setOnlyFavorites((f) => !f)}
            className={`inline-flex items-center gap-1.5 px-gutter-md py-gutter-sm rounded-full border font-label text-label-sm transition-colors ${
              onlyFavorites
                ? 'bg-primary-container text-on-primary-container border-secondary'
                : 'bg-surface-card text-on-surface-muted border-outline-subtle hover:bg-surface-subtle'
            }`}
          >
            <span className={`material-symbols-outlined text-[16px] ${onlyFavorites ? 'icon-filled' : ''}`}>
              favorite
            </span>
            Favorites
          </button>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"
          >
            <span className="material-symbols-outlined text-[18px]">edit_note</span>
            New Entry
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
        {entries.map((entry) => {
          const moodMeta = MOOD_META[entry.mood];
          return (
            <article
              key={entry.id}
              className="bg-surface-card border border-outline-subtle rounded-xl overflow-hidden shadow-sm flex flex-col"
            >
              {entry.imageUrl && (
                <div className="aspect-[16/10] overflow-hidden border-b border-outline-subtle relative">
                  <img
                    src={entry.imageUrl}
                    alt={entry.title}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => store.toggleJournalFavorite(entry.id)}
                    aria-label="Toggle favorite"
                    className="absolute top-3 right-3 w-9 h-9 rounded-full bg-surface-card/90 backdrop-blur-sm flex items-center justify-center shadow-sm"
                  >
                    <span
                      className={`material-symbols-outlined text-[20px] ${
                        entry.isFavorite ? 'text-primary icon-filled' : 'text-on-surface-muted'
                      }`}
                    >
                      favorite
                    </span>
                  </button>
                </div>
              )}

              <div className="p-gutter-lg flex flex-col gap-gutter-sm flex-1">
                <div className="flex items-center justify-between gap-2 text-label-sm font-label text-on-surface-muted">
                  <span>{formatLongDate(entry.date)}</span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-surface">
                    <span className="material-symbols-outlined text-[14px]">{moodMeta.icon}</span>
                    {moodMeta.shortLabel}
                  </span>
                </div>

                <h2 className="font-headline text-headline-md text-on-surface">{entry.title}</h2>
                <p className="font-body text-body-md text-on-surface-muted leading-relaxed flex-1">
                  {entry.content}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-outline-subtle mt-2">
                  <div className="flex flex-wrap gap-1.5">
                    {entry.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-0.5 rounded-full bg-primary-container/50 text-on-primary-container font-label text-[11px]"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    {entry.location && (
                      <span className="font-label text-label-sm text-on-surface-muted inline-flex items-center gap-0.5">
                        <span className="material-symbols-outlined text-[14px]">location_on</span>
                        {entry.location}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => store.deleteJournalEntry(entry.id)}
                      aria-label={`Delete "${entry.title}"`}
                      className="text-on-surface-muted hover:text-error"
                    >
                      <span className="material-symbols-outlined text-[18px]">delete</span>
                    </button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {entries.length === 0 && (
        <div className="bg-surface-card border border-outline-subtle rounded-xl p-gutter-xl text-center">
          <span className="material-symbols-outlined text-[40px] text-secondary mb-2">
            auto_stories
          </span>
          <p className="font-headline text-headline-md text-on-surface">No memories found</p>
          <p className="font-body text-body-md text-on-surface-muted mt-1">
            Start a new page to capture today’s quiet moment.
          </p>
        </div>
      )}

      {/* New Journal Entry Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-dark-charcoal/40 backdrop-blur-[2px] flex items-center justify-center p-gutter-md"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-xl bg-surface-card border border-outline-subtle rounded-xl shadow-xl p-gutter-lg max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-gutter-md">
              <h2 className="font-headline text-headline-md text-on-surface">New Journal Entry</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded-full hover:bg-surface-subtle flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Give this memory a gentle title..."
                className="px-gutter-md py-gutter-sm rounded-lg bg-surface border border-outline-subtle font-headline text-title-lg focus:outline-none focus:border-primary"
              />
              <div className="grid grid-cols-2 gap-gutter-md">
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="px-gutter-md py-2 rounded-lg bg-surface border border-outline-subtle font-body text-body-md"
                />
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Location (optional)"
                  className="px-gutter-md py-2 rounded-lg bg-surface border border-outline-subtle font-body text-body-md"
                />
              </div>
              <textarea
                rows={4}
                required
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write freely about how today felt, what you noticed, or what you’re grateful for..."
                className="px-gutter-md py-gutter-sm rounded-lg bg-surface border border-outline-subtle font-body text-body-md focus:outline-none focus:border-primary resize-none"
              />

              <div className="grid grid-cols-2 gap-gutter-md">
                <div>
                  <label className="block font-label text-label-sm text-on-surface-muted mb-1">
                    Mood
                  </label>
                  <select
                    value={mood}
                    onChange={(e) => setMood(e.target.value as MoodType)}
                    className="w-full px-gutter-md py-2 rounded-lg bg-surface border border-outline-subtle font-body text-body-md"
                  >
                    {Object.entries(MOOD_META).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-label text-label-sm text-on-surface-muted mb-1">
                    Tags (comma separated)
                  </label>
                  <input
                    type="text"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    className="w-full px-gutter-md py-2 rounded-lg bg-surface border border-outline-subtle font-body text-body-md"
                  />
                </div>
              </div>

              <div>
                <label className="block font-label text-label-sm text-on-surface-muted mb-2">
                  Cover Photograph
                </label>
                <div className="grid grid-cols-5 gap-2">
                  {PRESET_PHOTOS.map((p) => (
                    <button
                      key={p.url}
                      type="button"
                      onClick={() => setImageUrl(p.url)}
                      className={`rounded-lg overflow-hidden border-2 transition-colors ${
                        imageUrl === p.url ? 'border-primary' : 'border-transparent opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img src={p.url} alt={p.label} className="w-full aspect-square object-cover" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-gutter-sm pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-gutter-lg py-2 rounded-full border border-outline font-label text-label-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-gutter-lg py-2 rounded-full bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"
                >
                  Save Memory
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

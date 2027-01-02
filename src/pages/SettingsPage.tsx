import React, { useState } from 'react';
import { PlannerStore } from '../store/usePlannerStore';
import { SEASONAL_THEMES } from '../data/seed';

interface SettingsPageProps {
  store: PlannerStore;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({ store }) => {
  const [name, setName] = useState(store.state.profile.name);
  const [edition, setEdition] = useState(store.state.profile.edition);
  const [quote, setQuote] = useState(store.state.profile.greetingQuote);
  const [statusMsg, setStatusMsg] = useState('');

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    store.updateProfile({
      name: name.trim() || 'Friend',
      edition: edition.trim() || '2027 Edition',
      greetingQuote: quote.trim(),
    });
    setStatusMsg('Profile saved.');
    setTimeout(() => setStatusMsg(''), 2500);
  };

  const handleExport = () => {
    const blob = new Blob([store.exportData()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `my-life-planner-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('Backup downloaded.');
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = store.importData(String(reader.result || ''));
      setStatusMsg(ok ? 'Backup restored successfully!' : 'Invalid backup file.');
    };
    reader.readAsText(file);
  };

  return (
    <div className="flex flex-col gap-gutter-lg max-w-3xl">
      <header>
        <p className="font-label text-label-sm text-primary uppercase tracking-wider">
          Preferences & Data
        </p>
        <h1 className="font-headline text-display-lg-mobile lg:text-headline-lg text-on-surface">
          Settings
        </h1>
      </header>

      {statusMsg && (
        <div className="px-gutter-md py-gutter-sm rounded-lg bg-status-completed text-on-status font-label text-label-sm">
          {statusMsg}
        </div>
      )}

      {/* Profile */}
      <form
        onSubmit={handleSaveProfile}
        className="bg-surface-card border border-outline-subtle rounded-xl p-gutter-lg shadow-sm flex flex-col gap-gutter-md"
      >
        <h2 className="font-headline text-headline-md text-on-surface">Personalize Greeting</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
          <div>
            <label className="block font-label text-label-sm text-on-surface-muted mb-1">
              Your name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-gutter-md py-2 rounded-lg bg-surface border border-outline-subtle font-body text-body-md"
            />
          </div>
          <div>
            <label className="block font-label text-label-sm text-on-surface-muted mb-1">
              Edition label
            </label>
            <input
              type="text"
              value={edition}
              onChange={(e) => setEdition(e.target.value)}
              className="w-full px-gutter-md py-2 rounded-lg bg-surface border border-outline-subtle font-body text-body-md"
            />
          </div>
        </div>
        <div>
          <label className="block font-label text-label-sm text-on-surface-muted mb-1">
            Daily welcome quote
          </label>
          <textarea
            rows={2}
            value={quote}
            onChange={(e) => setQuote(e.target.value)}
            className="w-full px-gutter-md py-2 rounded-lg bg-surface border border-outline-subtle font-body text-body-md resize-none"
          />
        </div>
        <button
          type="submit"
          className="w-fit px-gutter-lg py-2 rounded-full bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"
        >
          Save Profile
        </button>
      </form>

      {/* Quick Theme Switcher */}
      <section className="bg-surface-card border border-outline-subtle rounded-xl p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
        <h2 className="font-headline text-headline-md text-on-surface">Seasonal Theme</h2>
        <div className="flex flex-wrap gap-2">
          {SEASONAL_THEMES.map((t) => {
            const active = store.state.theme === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => store.setTheme(t.id)}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border font-label text-label-sm ${
                  active
                    ? 'bg-primary-container text-on-primary-container border-primary'
                    : 'bg-surface text-on-surface-muted border-outline-subtle'
                }`}
              >
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: t.swatch }} />
                {t.name}
              </button>
            );
          })}
        </div>
      </section>

      {/* Backup & Restore */}
      <section className="bg-surface-card border border-outline-subtle rounded-xl p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
        <h2 className="font-headline text-headline-md text-on-surface">Data & Backups</h2>
        <p className="font-body text-body-md text-on-surface-muted">
          Everything is stored privately in your browser’s local storage. Export a JSON backup anytime.
        </p>
        <div className="flex flex-wrap gap-gutter-sm">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 px-gutter-lg py-2 rounded-full bg-primary text-on-primary hover:bg-primary-hover font-label text-label-sm"
          >
            <span className="material-symbols-outlined text-[18px]">download</span>
            Export Backup
          </button>
          <label className="inline-flex items-center gap-2 px-gutter-lg py-2 rounded-full border border-outline bg-surface hover:bg-surface-subtle font-label text-label-sm cursor-pointer">
            <span className="material-symbols-outlined text-[18px]">upload</span>
            Import Backup
            <input type="file" accept="application/json" onChange={handleImport} className="hidden" />
          </label>
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Clear all tasks, moods, journal entries, habits, goals, and notes?')) {
                store.clearAllData();
                setStatusMsg('All planner data cleared.');
              }
            }}
            className="inline-flex items-center gap-2 px-gutter-lg py-2 rounded-full border border-error/40 text-error hover:bg-error/10 font-label text-label-sm"
          >
            <span className="material-symbols-outlined text-[18px]">delete_sweep</span>
            Clear All Data
          </button>
        </div>
      </section>
    </div>
  );
};

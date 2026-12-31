import React from 'react';
import { PlannerStore } from '../store/usePlannerStore';
import { SEASONAL_THEMES } from '../data/seed';

interface SeasonalThemesProps {
  store: PlannerStore;
}

export const SeasonalThemes: React.FC<SeasonalThemesProps> = ({ store }) => {
  const activeTheme =
    SEASONAL_THEMES.find((t) => t.id === store.state.theme) || SEASONAL_THEMES[0];

  return (
    <div className="flex flex-col gap-gutter-lg">
      <header>
        <p className="font-label text-label-sm text-primary uppercase tracking-wider">
          Atmosphere & Holidays
        </p>
        <h1 className="font-headline text-display-lg-mobile lg:text-headline-lg text-on-surface">
          Festival & Seasonal Calendar Themes
        </h1>
        <p className="font-body text-body-md text-on-surface-muted mt-1">
          Select a palette below to transform your entire planner immediately. Your choice is saved automatically.
        </p>
      </header>

      {/* Active Theme Hero */}
      <section className="bg-surface-card border border-outline-subtle rounded-xl overflow-hidden shadow-sm grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-5 aspect-[16/10] lg:aspect-auto">
          <img
            src={activeTheme.banner}
            alt={activeTheme.name}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="lg:col-span-7 p-gutter-lg lg:p-gutter-xl flex flex-col justify-center gap-gutter-sm">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm w-fit">
            <span className="material-symbols-outlined text-[16px]">{activeTheme.icon}</span>
            Active Theme · {activeTheme.months}
          </span>
          <h2 className="font-headline text-headline-lg text-on-surface">{activeTheme.name}</h2>
          <p className="font-body text-body-lg text-on-surface-muted">{activeTheme.subtitle}</p>
        </div>
      </section>

      {/* Theme Picker Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
        {SEASONAL_THEMES.map((t) => {
          const active = store.state.theme === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => store.setTheme(t.id)}
              className={`text-left rounded-xl overflow-hidden bg-surface-card border-2 transition-all shadow-sm hover:-translate-y-0.5 ${
                active ? 'border-primary ring-2 ring-primary/20' : 'border-outline-subtle'
              }`}
            >
              <div className="h-32 overflow-hidden relative">
                <img src={t.banner} alt={t.name} className="w-full h-full object-cover" />
                {active && (
                  <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-surface-card text-primary font-label text-label-sm inline-flex items-center gap-1 shadow-sm">
                    <span className="material-symbols-outlined text-[14px] icon-filled">
                      check_circle
                    </span>
                    Active
                  </span>
                )}
              </div>
              <div className="p-gutter-md flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-headline text-title-lg text-on-surface">{t.name}</h3>
                  <div className="flex items-center gap-1">
                    <span
                      className="w-5 h-5 rounded-full border border-white shadow-sm"
                      style={{ backgroundColor: t.swatch }}
                    />
                    <span
                      className="w-5 h-5 rounded-full border border-white shadow-sm"
                      style={{ backgroundColor: t.container }}
                    />
                  </div>
                </div>
                <p className="font-body text-body-md text-on-surface-muted">{t.subtitle}</p>
                <span className="font-label text-label-sm text-primary mt-1">{t.months}</span>
              </div>
            </button>
          );
        })}
      </section>
    </div>
  );
};

import React from 'react';

export const PageSkeleton: React.FC = () => (
  <div
    className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-10 pt-6 lg:pt-8 pb-28 lg:pb-14 space-y-6 animate-pulse"
    role="status"
    aria-live="polite"
    aria-label="Loading view"
  >
    <div className="flex items-center justify-between gap-4">
      <div className="space-y-2.5">
        <div className="h-3 w-28 rounded-full bg-[var(--oria-divider)]" />
        <div className="h-9 w-56 rounded-2xl bg-[var(--oria-divider)]" />
      </div>
      <div className="h-10 w-10 rounded-full bg-[var(--oria-divider)]" />
    </div>

    <div className="h-14 w-full rounded-full bg-[var(--oria-divider)]/70" />

    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-7 oria-raised rounded-[28px] p-6 sm:p-8 min-h-[260px] space-y-4">
        <div className="h-3 w-36 rounded-full bg-[var(--oria-divider)]" />
        <div className="h-6 w-full rounded-xl bg-[var(--oria-divider)]" />
        <div className="h-6 w-11/12 rounded-xl bg-[var(--oria-divider)]" />
        <div className="h-6 w-2/3 rounded-xl bg-[var(--oria-divider)]" />
        <div className="pt-8 flex gap-3">
          <div className="h-10 w-10 rounded-full bg-[var(--oria-divider)]" />
          <div className="h-10 w-10 rounded-full bg-[var(--oria-divider)]" />
          <div className="h-10 w-24 rounded-full bg-[var(--oria-divider)] ml-auto" />
        </div>
      </div>

      <div className="lg:col-span-5 flex flex-col gap-5">
        <div className="oria-raised rounded-[26px] p-6 flex-1 space-y-3">
          <div className="h-3 w-28 rounded-full bg-[var(--oria-divider)]" />
          <div className="h-8 w-40 rounded-xl bg-[var(--oria-divider)]" />
          <div className="h-4 w-48 rounded-lg bg-[var(--oria-divider)]" />
          <div className="pt-4 h-11 w-full rounded-full bg-[var(--oria-divider)]" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="oria-raised rounded-[24px] p-5 h-28 bg-[var(--oria-surface)]" />
          <div className="oria-raised rounded-[24px] p-5 h-28 bg-[var(--oria-surface)]" />
        </div>
      </div>
    </div>
  </div>
);

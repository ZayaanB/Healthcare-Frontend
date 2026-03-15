'use client';

import { useAppStore } from '@/store/useAppStore';

export function TopBar() {
  const sceneMode = useAppStore((state) => state.sceneMode);
  const returnToHospital = useAppStore((state) => state.returnToHospital);

  return (
    <div className="pointer-events-auto flex items-center justify-between gap-4 px-4 py-4 md:px-5">
      <div className="medical-panel rounded-[24px] px-4 py-2.5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-slate-500">Hospital Care Dashboard</p>
      </div>

      <div className="flex items-center gap-3">
        {sceneMode === 'patient' ? (
          <button
            type="button"
            onClick={returnToHospital}
            className="rounded-full bg-slate-900 px-5 py-2.5 text-sm font-medium text-white shadow-lg transition hover:bg-slate-800"
          >
            Back to Floor Plan
          </button>
        ) : null}
      </div>
    </div>
  );
}

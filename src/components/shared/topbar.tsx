'use client';

import { useAppStore } from '@/store/useAppStore';

export function TopBar() {
  const sceneMode = useAppStore((state) => state.sceneMode);
  const returnToHospital = useAppStore((state) => state.returnToHospital);
  const toggleAnchorDebug = useAppStore((state) => state.toggleAnchorDebug);
  const toggleAnalysisDebug = useAppStore((state) => state.toggleAnalysisDebug);
  const analysisState = useAppStore((state) => state.analysisState);

  return (
    <div className="pointer-events-auto flex items-center justify-between gap-4 px-4 py-4 md:px-5">
      <div className="medical-panel rounded-[28px] px-5 py-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-slate-500">Elderly Care Dashboard</p>
        <h1 className="mt-1 text-xl font-semibold text-slate-900 md:text-2xl">Spatial Overview and Patient Inspection</h1>
      </div>

      <div className="flex items-center gap-3">
        <div className="medical-panel hidden rounded-full px-4 py-2 text-sm text-slate-600 md:block">
          {analysisState.message ?? 'Ready'}
        </div>
        <button
          type="button"
          onClick={toggleAnalysisDebug}
          className="medical-panel rounded-full px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-white"
        >
          Debug plan
        </button>
        <button
          type="button"
          onClick={toggleAnchorDebug}
          className="medical-panel rounded-full px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-white"
        >
          Debug anchors
        </button>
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

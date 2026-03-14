'use client';

import { useMemo } from 'react';
import { Legend } from '@/components/hospital/legend';
import { ConditionPopup } from '@/components/patient/condition-popup';
import { AnalysisDiagnostics } from '@/components/shared/analysis-diagnostics';
import { TopBar } from '@/components/shared/topbar';
import { UploadPanel } from '@/components/shared/upload-panel';
import { WarningStack } from '@/components/shared/warning-stack';
import { useAppStore } from '@/store/useAppStore';

export function OverlayLayout() {
  const sceneMode = useAppStore((state) => state.sceneMode);
  const selectedRoomId = useAppStore((state) => state.selectedRoomId);
  const selectedPatientId = useAppStore((state) => state.selectedPatientId);
  const parsedFloorplan = useAppStore((state) => state.parsedFloorplan);
  const patients = useAppStore((state) => state.patients);

  const selectedRoom = useMemo(
    () => parsedFloorplan.classifiedRooms.find((room) => room.id === selectedRoomId) ?? null,
    [parsedFloorplan.classifiedRooms, selectedRoomId],
  );
  const selectedPatient = useMemo(
    () => patients.find((patient) => patient.id === selectedPatientId) ?? null,
    [patients, selectedPatientId],
  );

  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex flex-col">
      <TopBar />

      <div className="grid flex-1 gap-4 px-4 pb-4 md:grid-cols-[320px_minmax(0,1fr)_320px] md:px-5 md:pb-5">
        <div className="pointer-events-auto order-2 flex max-h-[calc(100vh-6.5rem)] flex-col gap-4 overflow-hidden md:order-1">
          <UploadPanel />
          <AnalysisDiagnostics />
        </div>

        <div className="order-1 md:order-2" />

        <div className="pointer-events-auto order-3 flex max-h-[calc(100vh-6.5rem)] flex-col gap-4 overflow-hidden">
          <Legend />
          <div className="medical-panel scrollbar-thin overflow-auto rounded-[28px] p-4">
            {sceneMode === 'hospital' ? (
              <>
                <h2 className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Room Focus</h2>
                {selectedRoom ? (
                  <div className="mt-3 space-y-3">
                    <div>
                      <h3 className="text-2xl font-semibold text-slate-900">{selectedRoom.name}</h3>
                      <p className="mt-1 text-sm text-slate-600">
                        {selectedRoom.type === 'care'
                          ? 'Care room with patient-specific priority coloring.'
                          : 'Support or common-use room shown in muted tones.'}
                      </p>
                    </div>
                    <dl className="grid grid-cols-2 gap-3 text-sm text-slate-600">
                      <div className="rounded-2xl bg-white/70 p-3">
                        <dt className="text-[11px] uppercase tracking-[0.18em] text-slate-400">Type</dt>
                        <dd className="mt-1 font-medium text-slate-900">{selectedRoom.type}</dd>
                      </div>
                      <div className="rounded-2xl bg-white/70 p-3">
                        <dt className="text-[11px] uppercase tracking-[0.18em] text-slate-400">Confidence</dt>
                        <dd className="mt-1 font-medium text-slate-900">{Math.round(selectedRoom.confidence * 100)}%</dd>
                      </div>
                    </dl>
                  </div>
                ) : (
                  <p className="mt-3 text-sm text-slate-600">
                    Select a room in the floor plan to inspect its classification, or tap a care room to open the patient scene.
                  </p>
                )}
              </>
            ) : (
              <>
                <h2 className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Patient Focus</h2>
                {selectedPatient ? (
                  <div className="mt-3 space-y-3">
                    <div>
                      <h3 className="text-2xl font-semibold text-slate-900">{selectedPatient.name}</h3>
                      <p className="mt-1 text-sm text-slate-600">
                        Age {selectedPatient.age} • {selectedPatient.conditions.length} active conditions
                      </p>
                    </div>
                    <p className="rounded-2xl bg-white/70 p-3 text-sm text-slate-600">{selectedPatient.summary}</p>
                  </div>
                ) : (
                  <p className="mt-3 text-sm text-slate-600">Select a care room to inspect patient conditions.</p>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      <WarningStack />
      <ConditionPopup />
    </div>
  );
}

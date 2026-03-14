'use client';

import { create } from 'zustand';
import { assignPatientsToFloorplan } from '@/lib/data/patient-assignment';
import { mockFloorplan } from '@/lib/data/mock-floorplan';
import type { ParsedFloorplan, Patient, SceneMode, TransitionState } from '@/types/domain';

interface UploadState {
  previewUrl: string | null;
  fileName: string | null;
  status: 'idle' | 'ready' | 'error';
  error: string | null;
}

interface AnalysisState {
  status: 'idle' | 'running' | 'complete' | 'error';
  mode: 'mock' | 'rich' | 'fallback' | null;
  message: string | null;
}

interface DebugState {
  showAnchors: boolean;
  showAnalysis: boolean;
}

interface PopupScreenPosition {
  x: number;
  y: number;
  visible: boolean;
}

interface AppStore {
  sceneMode: SceneMode;
  transitionState: TransitionState;
  selectedRoomId: string | null;
  selectedPatientId: string | null;
  selectedConditionId: string | null;
  parsedFloorplan: ParsedFloorplan;
  patients: Patient[];
  uploadState: UploadState;
  analysisState: AnalysisState;
  activeRequestId: string | null;
  activeAbortController: AbortController | null;
  debug: DebugState;
  popupScreenPosition: PopupScreenPosition;
  cameraResetNonce: number;
  hydrateMock: () => void;
  setUploadReady: (payload: { previewUrl: string; fileName: string }) => void;
  setUploadError: (message: string) => void;
  setAnalysisRunning: (requestId: string, controller: AbortController) => void;
  finishAnalysis: (payload: { parsedFloorplan: ParsedFloorplan; requestId: string; mode: 'mock' | 'rich' | 'fallback' }) => void;
  failAnalysis: (requestId: string, message: string) => void;
  resetForUpload: () => void;
  selectRoom: (roomId: string | null) => void;
  enterPatientMode: (roomId: string, patientId: string) => void;
  returnToHospital: () => void;
  selectCondition: (conditionId: string | null) => void;
  setPopupScreenPosition: (payload: PopupScreenPosition) => void;
  toggleAnchorDebug: () => void;
  toggleAnalysisDebug: () => void;
  requestCameraReset: () => void;
}

const seeded = assignPatientsToFloorplan(structuredClone(mockFloorplan), 'mock');

export const useAppStore = create<AppStore>((set, get) => ({
  sceneMode: 'hospital',
  transitionState: 'idle',
  selectedRoomId: null,
  selectedPatientId: null,
  selectedConditionId: null,
  parsedFloorplan: seeded.parsedFloorplan,
  patients: seeded.patients,
  uploadState: {
    previewUrl: null,
    fileName: null,
    status: 'idle',
    error: null,
  },
  analysisState: {
    status: 'idle',
    mode: 'mock',
    message: 'Showing the default demo scene.',
  },
  activeRequestId: null,
  activeAbortController: null,
  debug: {
    showAnchors: false,
    showAnalysis: false,
  },
  popupScreenPosition: {
    x: 0,
    y: 0,
    visible: false,
  },
  cameraResetNonce: 0,
  hydrateMock: () => {
    const next = assignPatientsToFloorplan(structuredClone(mockFloorplan), 'mock');
    set({
      parsedFloorplan: next.parsedFloorplan,
      patients: next.patients,
      selectedRoomId: null,
      selectedPatientId: null,
      selectedConditionId: null,
      sceneMode: 'hospital',
      transitionState: 'idle',
      analysisState: {
        status: 'idle',
        mode: 'mock',
        message: 'Showing the default demo scene.',
      },
      cameraResetNonce: get().cameraResetNonce + 1,
    });
  },
  setUploadReady: ({ previewUrl, fileName }) =>
    set({
      uploadState: {
        previewUrl,
        fileName,
        status: 'ready',
        error: null,
      },
    }),
  setUploadError: (message) =>
    set({
      uploadState: {
        previewUrl: get().uploadState.previewUrl,
        fileName: get().uploadState.fileName,
        status: 'error',
        error: message,
      },
    }),
  setAnalysisRunning: (requestId, controller) =>
    set({
      sceneMode: 'hospital',
      transitionState: 'analyzing',
      selectedRoomId: null,
      selectedPatientId: null,
      selectedConditionId: null,
      activeRequestId: requestId,
      activeAbortController: controller,
      analysisState: {
        status: 'running',
        mode: null,
        message: 'Analyzing uploaded floor plan...',
      },
    }),
  finishAnalysis: ({ parsedFloorplan, requestId, mode }) => {
    if (get().activeRequestId !== requestId) {
      return;
    }

    const next = assignPatientsToFloorplan(structuredClone(parsedFloorplan), parsedFloorplan.metadata.imageHash ?? requestId);
    set({
      parsedFloorplan: next.parsedFloorplan,
      patients: next.patients,
      sceneMode: 'hospital',
      transitionState: 'idle',
      selectedRoomId: null,
      selectedPatientId: null,
      selectedConditionId: null,
      activeRequestId: null,
      activeAbortController: null,
      analysisState: {
        status: 'complete',
        mode,
        message: mode === 'rich' ? 'Rich analysis complete.' : 'Fallback analysis complete.',
      },
    });
  },
  failAnalysis: (requestId, message) => {
    if (get().activeRequestId !== requestId) {
      return;
    }

    set({
      transitionState: 'idle',
      activeRequestId: null,
      activeAbortController: null,
      analysisState: {
        status: 'error',
        mode: null,
        message,
      },
    });
  },
  resetForUpload: () => {
    get().activeAbortController?.abort();
    set({
      sceneMode: 'hospital',
      transitionState: 'idle',
      selectedRoomId: null,
      selectedPatientId: null,
      selectedConditionId: null,
      activeRequestId: null,
      popupScreenPosition: {
        x: 0,
        y: 0,
        visible: false,
      },
      cameraResetNonce: get().cameraResetNonce + 1,
    });
  },
  selectRoom: (roomId) => set({ selectedRoomId: roomId }),
  enterPatientMode: (roomId, patientId) =>
    set({
      sceneMode: 'patient',
      transitionState: 'toPatient',
      selectedRoomId: roomId,
      selectedPatientId: patientId,
      selectedConditionId: null,
    }),
  returnToHospital: () =>
    set({
      sceneMode: 'hospital',
      transitionState: 'toHospital',
      selectedConditionId: null,
      popupScreenPosition: {
        x: 0,
        y: 0,
        visible: false,
      },
      cameraResetNonce: get().cameraResetNonce + 1,
    }),
  selectCondition: (conditionId) => set({ selectedConditionId: conditionId }),
  setPopupScreenPosition: (payload) => set({ popupScreenPosition: payload }),
  toggleAnchorDebug: () => set((state) => ({ debug: { ...state.debug, showAnchors: !state.debug.showAnchors } })),
  toggleAnalysisDebug: () => set((state) => ({ debug: { ...state.debug, showAnalysis: !state.debug.showAnalysis } })),
  requestCameraReset: () => set((state) => ({ cameraResetNonce: state.cameraResetNonce + 1 })),
}));

'use client';

import { AnchorAdjusterPopup } from '@/components/patient/anchor-adjuster-popup';
import { Legend } from '@/components/hospital/legend';
import { ConditionPopup } from '@/components/patient/condition-popup';
import { TopBar } from '@/components/shared/topbar';
import { UploadPanel } from '@/components/shared/upload-panel';
import { WarningStack } from '@/components/shared/warning-stack';

export function OverlayLayout() {
  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex flex-col">
      <TopBar />

      <div className="grid flex-1 gap-4 px-4 pb-4 md:grid-cols-[320px_minmax(0,1fr)_320px] md:px-5 md:pb-5">
        <div className="pointer-events-auto order-2 flex max-h-[calc(100vh-6.5rem)] flex-col gap-4 overflow-hidden md:order-1">
          <UploadPanel />
        </div>

        <div className="order-1 md:order-2" />

        <div className="pointer-events-auto order-3 flex max-h-[calc(100vh-6.5rem)] flex-col gap-4 overflow-hidden">
          <Legend />
        </div>
      </div>

      <WarningStack />
      <ConditionPopup />
      <AnchorAdjusterPopup />
    </div>
  );
}

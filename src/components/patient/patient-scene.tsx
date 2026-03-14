'use client';

import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { Vector3 } from 'three';
import type { Group } from 'three';
import { AnchorDebug } from '@/components/patient/anchor-debug';
import { ConditionMarker } from '@/components/patient/condition-marker';
import { NormalizedHumanModel } from '@/components/patient/normalized-human-model';
import { bodyAnchors } from '@/lib/scene/body-anchors';
import { getMarkerSpread } from '@/lib/scene/marker-layout';
import { useAppStore } from '@/store/useAppStore';

export function PatientScene() {
  const modelSpaceRef = useRef<Group>(null);
  const patients = useAppStore((state) => state.patients);
  const selectedPatientId = useAppStore((state) => state.selectedPatientId);
  const selectedConditionId = useAppStore((state) => state.selectedConditionId);
  const selectCondition = useAppStore((state) => state.selectCondition);
  const debug = useAppStore((state) => state.debug);
  const setPopupScreenPosition = useAppStore((state) => state.setPopupScreenPosition);

  const patient = useMemo(
    () => patients.find((entry) => entry.id === selectedPatientId) ?? null,
    [patients, selectedPatientId],
  );

  const markerLayouts = useMemo(() => {
    if (!patient) {
      return [];
    }

    return patient.conditions.map((condition) => {
      const siblings = patient.conditions.filter((entry) => entry.bodyArea === condition.bodyArea);
      const anchor = bodyAnchors[condition.bodyArea];
      const index = siblings.findIndex((entry) => entry.id === condition.id);
      const spread = getMarkerSpread(condition.bodyArea, index, siblings.length, selectedConditionId === condition.id);
      return {
        condition,
        position: [
          anchor.position[0] + spread[0],
          anchor.position[1] + spread[1],
          anchor.position[2] + anchor.forwardOffset + spread[2],
        ] as [number, number, number],
      };
    });
  }, [patient, selectedConditionId]);

  useFrame(({ camera, size }) => {
    if (!modelSpaceRef.current || !selectedConditionId) {
      return;
    }

    const selected = markerLayouts.find((entry) => entry.condition.id === selectedConditionId);
    if (!selected) {
      return;
    }

    const worldPosition = new Vector3(...selected.position);
    modelSpaceRef.current.localToWorld(worldPosition);
    worldPosition.project(camera);
    const x = (worldPosition.x * 0.5 + 0.5) * size.width;
    const y = (-worldPosition.y * 0.5 + 0.5) * size.height;
    setPopupScreenPosition({
      x,
      y,
      visible: worldPosition.z < 1,
    });
  });

  if (!patient) {
    return null;
  }

  return (
    <group position={[0, 0, 0]}>
      <mesh position={[0, -0.08, 0]}>
        <cylinderGeometry args={[3.6, 3.9, 0.12, 48]} />
        <meshStandardMaterial color="#f5f8f7" />
      </mesh>

      <NormalizedHumanModel ref={modelSpaceRef}>
        {markerLayouts.map((entry) => (
          <ConditionMarker
            key={entry.condition.id}
            condition={entry.condition}
            position={entry.position}
            selected={selectedConditionId === entry.condition.id}
            onSelect={selectCondition}
          />
        ))}
        {debug.showAnchors ? <AnchorDebug /> : null}
      </NormalizedHumanModel>
    </group>
  );
}

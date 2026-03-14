'use client';

import { useMemo } from 'react';
import { RoomMesh } from '@/components/hospital/room-mesh';
import { priorityToColor } from '@/lib/scene/priority-colors';
import { useAppStore } from '@/store/useAppStore';

export function HospitalScene() {
  const parsedFloorplan = useAppStore((state) => state.parsedFloorplan);
  const patients = useAppStore((state) => state.patients);
  const debug = useAppStore((state) => state.debug);

  const patientMap = useMemo(() => new Map(patients.map((patient) => [patient.id, patient])), [patients]);

  return (
    <group>
      <mesh position={[10, -0.09, 7]}>
        <boxGeometry args={[28, 0.12, 22]} />
        <meshStandardMaterial color="#f7fbfb" />
      </mesh>

      <mesh position={[10, -0.02, 7]}>
        <boxGeometry args={[26, 0.01, 18]} />
        <meshStandardMaterial color="#eef3f5" transparent opacity={0.85} />
      </mesh>

      {parsedFloorplan.classifiedRooms.map((room) => (
        <RoomMesh key={room.id} room={room} patient={room.patientId ? patientMap.get(room.patientId) : undefined} />
      ))}

      {debug.showAnalysis
        ? parsedFloorplan.classifiedRooms
            .filter((room) => room.visual.kind === 'rect' && room.type === 'care')
            .map((room) => {
              if (room.visual.kind !== 'rect') {
                return null;
              }

              return (
                <mesh
                  key={`${room.id}-outline`}
                  position={[room.visual.rect.x, room.visual.rect.height + 0.02, room.visual.rect.z]}
                >
                  <boxGeometry args={[room.visual.rect.width + 0.06, 0.02, room.visual.rect.depth + 0.06]} />
                  <meshStandardMaterial color={priorityToColor[room.priority]} transparent opacity={0.18} />
                </mesh>
              );
            })
        : null}
    </group>
  );
}

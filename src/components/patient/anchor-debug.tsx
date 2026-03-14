'use client';

import { Text } from '@react-three/drei';
import { bodyAnchors } from '@/lib/scene/body-anchors';

export function AnchorDebug() {
  return (
    <group>
      {Object.values(bodyAnchors).map((anchor) => (
        <group key={anchor.id} position={anchor.position}>
          <mesh>
            <sphereGeometry args={[0.035, 14, 14]} />
            <meshBasicMaterial color="#0f172a" />
          </mesh>
          <Text position={[0, 0.08, 0]} fontSize={0.06} color="#0f172a" anchorX="center" anchorY="middle">
            {anchor.label}
          </Text>
        </group>
      ))}
    </group>
  );
}

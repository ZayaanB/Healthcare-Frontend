import type { BodyAnchorId } from '@/types/domain';

export interface BodyAnchor {
  id: BodyAnchorId;
  label: string;
  position: [number, number, number];
  forwardOffset: number;
  popupDirection?: 'left' | 'right' | 'center';
  severityScale?: number;
}

export const bodyAnchors: Record<BodyAnchorId, BodyAnchor> = {
  head: {
    id: 'head',
    label: 'Head',
    position: [0, 1.95, 0.12],
    forwardOffset: 0.14,
    popupDirection: 'right',
    severityScale: 1,
  },
  chest: {
    id: 'chest',
    label: 'Chest',
    position: [0, 1.49, 0.12],
    forwardOffset: 0.15,
    popupDirection: 'right',
    severityScale: 1.05,
  },
  heart: {
    id: 'heart',
    label: 'Heart',
    position: [-0.09, 1.48, 0.14],
    forwardOffset: 0.17,
    popupDirection: 'right',
    severityScale: 1.08,
  },
  lungs: {
    id: 'lungs',
    label: 'Lungs',
    position: [0.08, 1.49, 0.14],
    forwardOffset: 0.17,
    popupDirection: 'left',
    severityScale: 1.08,
  },
  liver: {
    id: 'liver',
    label: 'Liver',
    position: [0.13, 1.18, 0.15],
    forwardOffset: 0.15,
    popupDirection: 'left',
    severityScale: 1,
  },
  abdomen: {
    id: 'abdomen',
    label: 'Abdomen',
    position: [0, 1.02, 0.13],
    forwardOffset: 0.15,
    popupDirection: 'right',
    severityScale: 0.96,
  },
  leftArm: {
    id: 'leftArm',
    label: 'Left Arm',
    position: [-0.34, 0.95, 0.08],
    forwardOffset: 0.08,
    popupDirection: 'right',
    severityScale: 0.92,
  },
  rightArm: {
    id: 'rightArm',
    label: 'Right Arm',
    position: [0.34, 0.95, 0.08],
    forwardOffset: 0.08,
    popupDirection: 'left',
    severityScale: 0.92,
  },
  leftLeg: {
    id: 'leftLeg',
    label: 'Left Leg',
    position: [-0.11, 0.42, 0.1],
    forwardOffset: 0.08,
    popupDirection: 'right',
    severityScale: 0.9,
  },
  rightLeg: {
    id: 'rightLeg',
    label: 'Right Leg',
    position: [0.11, 0.42, 0.1],
    forwardOffset: 0.08,
    popupDirection: 'left',
    severityScale: 0.9,
  },
};

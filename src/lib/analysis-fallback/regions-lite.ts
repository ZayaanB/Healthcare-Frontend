import type { RoomCandidate } from '@/types/domain';

export function buildHeuristicRoomCandidates({
  width,
  height,
  contentBounds,
}: {
  width: number;
  height: number;
  contentBounds: { x: number; y: number; width: number; height: number };
}): {
  roomCandidates: RoomCandidate[];
  ignoredRegions: Array<{ id: string; reason: string; bounds: { x: number; y: number; width: number; height: number } }>;
} {
  const planX = contentBounds.x;
  const planY = contentBounds.y;
  const planWidth = contentBounds.width;
  const planHeight = contentBounds.height;
  const rightBand = Math.round(planWidth * 0.19);
  const hasLegendBand = rightBand > 40;
  const effectiveWidth = hasLegendBand ? planWidth - rightBand : planWidth;
  const commonWidth = effectiveWidth * 0.52;
  const commonHeight = planHeight * 0.42;
  const commonX = planX + effectiveWidth * 0.24;
  const commonY = planY + planHeight * 0.27;
  const topBandY = planY + planHeight * 0.05;
  const bottomBandY = planY + planHeight * 0.74;
  const rightServiceX = planX + effectiveWidth * 0.75;

  const roomCandidates: RoomCandidate[] = [
    createRect('common-area', 'Common Area', commonX, commonY, commonWidth, commonHeight),
    createRect('dining-room', 'Dining Room', commonX + commonWidth * 0.32, commonY + commonHeight * 0.16, commonWidth * 0.18, commonHeight * 0.28),
    createRect('kitchen', 'Kitchen', commonX + commonWidth * 0.66, commonY + commonHeight * 0.2, commonWidth * 0.18, commonHeight * 0.24),
    createRect('service-1', 'Storage', rightServiceX, commonY + commonHeight * 0.02, effectiveWidth * 0.14, planHeight * 0.14),
    createRect('service-2', 'Utility', rightServiceX, commonY + commonHeight * 0.2, effectiveWidth * 0.14, planHeight * 0.14),
    createRect('service-3', 'Mechanical', rightServiceX, commonY + commonHeight * 0.38, effectiveWidth * 0.14, planHeight * 0.14),
  ];

  const topRoomWidth = effectiveWidth * 0.16;
  const topRoomGap = effectiveWidth * 0.03;
  for (let index = 0; index < 3; index += 1) {
    roomCandidates.push(
      createRect(
        `resident-top-${index + 1}`,
        `Room ${101 + index}`,
        planX + 12 + index * (topRoomWidth + topRoomGap),
        topBandY,
        topRoomWidth,
        planHeight * 0.18,
      ),
    );
  }

  for (let index = 0; index < 2; index += 1) {
    roomCandidates.push(
      createRect(
        `resident-left-${index + 1}`,
        `Room ${201 + index}`,
        planX,
        planY + planHeight * (0.22 + index * 0.23),
        effectiveWidth * 0.16,
        planHeight * 0.18,
      ),
    );
  }

  for (let index = 0; index < 3; index += 1) {
    roomCandidates.push(
      createRect(
        `resident-bottom-${index + 1}`,
        `Room ${301 + index}`,
        planX + effectiveWidth * (0.44 + index * 0.16),
        bottomBandY,
        effectiveWidth * 0.14,
        planHeight * 0.18,
      ),
    );
  }

  return {
    roomCandidates,
    ignoredRegions: hasLegendBand
      ? [
          {
            id: 'legend-band',
            reason: 'Legend or title block',
            bounds: {
              x: planX + effectiveWidth,
              y: planY,
              width: rightBand,
              height: planHeight * 0.6,
            },
          },
        ]
      : [],
  };
}

function createRect(id: string, name: string, x: number, y: number, width: number, height: number): RoomCandidate {
  return {
    id,
    name,
    parsedLabel: name,
    labelSource: 'heuristic',
    confidence: name.startsWith('Room') ? 0.72 : 0.78,
    kind: 'rect',
    rect: {
      x,
      y,
      width,
      height,
    },
    source: 'fallback',
  };
}

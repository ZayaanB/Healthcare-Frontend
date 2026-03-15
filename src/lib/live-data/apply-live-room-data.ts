import { getPatientDisplayId } from '@/lib/data/patient-identity';
import { mockFloorplan } from '@/lib/data/mock-floorplan';
import { priorityToColor } from '@/lib/scene/priority-colors';
import type { Condition, ParsedFloorplan, Patient, Priority, RoomRecord, RoomType, Severity } from '@/types/domain';
import type { LiveConditionPayload, LivePatientPayload, LiveRoomFeedRequest, LiveRoomPayload } from '@/types/live-data';

const priorityValues: Priority[] = ['none', 'low', 'medium', 'high', 'critical'];
const roomTypeValues: RoomType[] = ['care', 'nonCare', 'unknown'];
const occupancyValues = ['occupied', 'vacant', 'observation', 'unknown'] as const;
const severityValues: Severity[] = ['low', 'medium', 'high', 'critical'];
const bodyAreaValues = ['head', 'chest', 'heart', 'lungs', 'liver', 'abdomen', 'leftArm', 'rightArm', 'leftLeg', 'rightLeg'] as const;

type BodyAreaValue = (typeof bodyAreaValues)[number];

export interface ApplyLiveRoomDataResult {
  parsedFloorplan: ParsedFloorplan;
  patients: Patient[];
  assignedRoomIds: string[];
  unassignedRoomIds: string[];
}

export function applyLiveRoomFeed(request: LiveRoomFeedRequest): ApplyLiveRoomDataResult {
  const baseFloorplan = structuredClone(request.baseFloorplan ?? mockFloorplan);
  const normalizedRooms = Array.isArray(request.rooms) ? request.rooms.map(normalizeLiveRoomPayload) : [];
  const slotCandidates = getSlotCandidates(baseFloorplan.classifiedRooms);
  const patients: Patient[] = [];
  const assignedRoomIds: string[] = [];

  resetRoomAssignments(baseFloorplan.classifiedRooms);

  normalizedRooms.slice(0, slotCandidates.length).forEach((payload, index) => {
    const targetRoom = slotCandidates[index];
    if (!targetRoom) {
      return;
    }

    const patient = normalizePatientPayload(payload.patient, index);
    const derivedPriority = payload.priority;
    const resolvedRoomType = payload.roomType ?? 'care';

    targetRoom.name = payload.roomName || payload.roomLabel || '';
    targetRoom.parsedLabel = payload.parsedLabel || payload.roomLabel || payload.roomName || '';
    targetRoom.type = resolvedRoomType;
    targetRoom.priority = derivedPriority;
    targetRoom.displayColor = payload.displayColor || (derivedPriority === 'none' ? priorityToColor.none : undefined);
    targetRoom.occupancyStatus = payload.occupancyStatus;
    targetRoom.confidence = payload.confidence;
    targetRoom.patientId = patient.id;

    patient.roomId = targetRoom.id;
    patients.push(patient);
    assignedRoomIds.push(targetRoom.id);
  });

  const unassignedRoomIds = slotCandidates.slice(assignedRoomIds.length).map((room) => room.id);
  markUnassignedRooms(slotCandidates.slice(assignedRoomIds.length));

  return {
    parsedFloorplan: baseFloorplan,
    patients,
    assignedRoomIds,
    unassignedRoomIds,
  };
}

function getSlotCandidates(rooms: RoomRecord[]) {
  const careRooms = rooms.filter((room) => room.visual.kind === 'rect' && room.type === 'care');
  const fallbackRooms = rooms.filter((room) => room.visual.kind === 'rect' && room.type !== 'care');

  return [...careRooms, ...fallbackRooms];
}

function resetRoomAssignments(rooms: RoomRecord[]) {
  rooms.forEach((room) => {
    room.patientId = undefined;
    if (room.type === 'care') {
      room.priority = 'none';
      room.displayColor = priorityToColor.none;
      room.occupancyStatus = 'unknown';
    }
  });
}

function markUnassignedRooms(rooms: RoomRecord[]) {
  rooms.forEach((room) => {
    room.patientId = undefined;
    room.priority = 'none';
    room.displayColor = priorityToColor.none;
    room.occupancyStatus = 'unknown';
  });
}

function normalizeLiveRoomPayload(payload: LiveRoomPayload): Required<Pick<LiveRoomPayload, 'roomName' | 'roomLabel' | 'parsedLabel' | 'priority' | 'occupancyStatus' | 'confidence' | 'displayColor'>> &
  Pick<LiveRoomPayload, 'roomExternalId' | 'roomType' | 'patient'> {
  return {
    roomExternalId: normalizeString(payload.roomExternalId),
    roomName: normalizeString(payload.roomName),
    roomLabel: normalizeString(payload.roomLabel),
    parsedLabel: normalizeString(payload.parsedLabel),
    roomType: normalizeRoomType(payload.roomType),
    priority: normalizePriority(payload.priority),
    occupancyStatus: normalizeOccupancy(payload.occupancyStatus),
    confidence: normalizeConfidence(payload.confidence),
    displayColor: normalizeString(payload.displayColor),
    patient: payload.patient ?? null,
  };
}

function normalizePatientPayload(payload: LivePatientPayload | null | undefined, index: number): Patient {
  const fallbackId = `live-patient-${index + 1}`;
  const id = normalizeString(payload?.id) || fallbackId;
  const displayId = normalizeString(payload?.displayId) || getPatientDisplayId({ id });
  const conditions = Array.isArray(payload?.conditions)
    ? payload!.conditions.map((condition, conditionIndex) => normalizeConditionPayload(condition, id, conditionIndex))
    : [];

  return {
    id,
    name: displayId,
    age: Number.isFinite(payload?.age) ? Math.max(0, Math.round(Number(payload?.age))) : 0,
    summary: normalizeString(payload?.summary),
    roomId: undefined,
    conditions,
  };
}

function normalizeConditionPayload(payload: LiveConditionPayload, patientId: string, index: number): Condition {
  const severity = normalizeSeverity(payload.severity);
  return {
    id: normalizeString(payload.id) || `${patientId}-condition-${index + 1}`,
    label: normalizeString(payload.label),
    bodyArea: normalizeBodyArea(payload.bodyArea),
    severity,
    color: normalizeColor(payload.color, priorityToColor.none),
    shortDescription: normalizeString(payload.shortDescription),
    detailedNotes: normalizeString(payload.detailedNotes),
    monitoring: normalizeString(payload.monitoring),
    recommendedSupport: normalizeString(payload.recommendedSupport),
  };
}

function normalizeString(value: unknown) {
  return typeof value === 'string' ? value : '';
}

function normalizePriority(value: unknown): Priority {
  return priorityValues.includes(value as Priority) ? (value as Priority) : 'none';
}

function normalizeRoomType(value: unknown): RoomType {
  return roomTypeValues.includes(value as RoomType) ? (value as RoomType) : 'care';
}

function normalizeOccupancy(value: unknown): RoomRecord['occupancyStatus'] {
  return occupancyValues.includes(value as RoomRecord['occupancyStatus']) ? (value as RoomRecord['occupancyStatus']) : 'unknown';
}

function normalizeSeverity(value: unknown): Severity {
  return severityValues.includes(value as Severity) ? (value as Severity) : 'low';
}

function normalizeBodyArea(value: unknown): BodyAreaValue {
  return bodyAreaValues.includes(value as BodyAreaValue) ? (value as BodyAreaValue) : 'abdomen';
}

function normalizeConfidence(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 1;
}

function normalizeColor(value: unknown, fallback: string) {
  return typeof value === 'string' && value.trim().length > 0 ? value : fallback;
}

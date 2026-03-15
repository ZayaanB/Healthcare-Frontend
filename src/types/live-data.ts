import type { BodyAnchorId, OccupancyStatus, ParsedFloorplan, Priority, RoomType, Severity } from '@/types/domain';

export interface LiveConditionPayload {
  id?: string;
  label?: string;
  bodyArea?: BodyAnchorId;
  severity?: Severity;
  color?: string;
  shortDescription?: string;
  detailedNotes?: string;
  monitoring?: string;
  recommendedSupport?: string;
}

export interface LivePatientPayload {
  id?: string;
  displayId?: string;
  age?: number;
  summary?: string;
  conditions?: LiveConditionPayload[];
}

export interface LiveRoomPayload {
  roomExternalId?: string;
  roomName?: string;
  roomLabel?: string;
  parsedLabel?: string;
  roomType?: RoomType;
  priority?: Priority;
  occupancyStatus?: OccupancyStatus;
  confidence?: number;
  displayColor?: string;
  patient?: LivePatientPayload | null;
}

export interface LiveRoomFeedRequest {
  rooms: LiveRoomPayload[];
  baseFloorplan?: ParsedFloorplan;
}

export interface LiveRoomFeedTemplate {
  templateVersion: string;
  defaults: {
    missingStrings: '';
    missingRoomPriority: Priority;
    missingRoomColor: string;
    missingRoomType: RoomType;
    missingOccupancyStatus: OccupancyStatus;
    missingConditionSeverity: Severity;
    missingConditionColor: string;
    missingConditionBodyArea: BodyAnchorId;
  };
  options: {
    priority: Priority[];
    roomType: RoomType[];
    occupancyStatus: OccupancyStatus[];
    severity: Severity[];
    bodyArea: BodyAnchorId[];
  };
  rooms: LiveRoomPayload[];
}

import { NextResponse } from 'next/server';
import { applyLiveRoomFeed } from '@/lib/live-data/apply-live-room-data';
import { liveRoomFeedTemplate } from '@/lib/live-data/template';
import type { LiveRoomFeedRequest } from '@/types/live-data';
import type { LiveRoomDataApiError, LiveRoomDataApiResponse, LiveRoomDataTemplateApiResponse } from '@/types/api';

export const runtime = 'nodejs';

export async function GET() {
  const payload: LiveRoomDataTemplateApiResponse = {
    ok: true,
    template: liveRoomFeedTemplate,
  };

  return NextResponse.json(payload);
}

export async function POST(request: Request) {
  let body: LiveRoomFeedRequest;

  try {
    body = (await request.json()) as LiveRoomFeedRequest;
  } catch {
    const payload: LiveRoomDataApiError = {
      ok: false,
      reason: 'Invalid JSON payload.',
    };
    return NextResponse.json(payload, { status: 400 });
  }

  if (!Array.isArray(body.rooms)) {
    const payload: LiveRoomDataApiError = {
      ok: false,
      reason: 'Expected a rooms array in the request body.',
    };
    return NextResponse.json(payload, { status: 400 });
  }

  const result = applyLiveRoomFeed(body);
  const payload: LiveRoomDataApiResponse = {
    ok: true,
    parsedFloorplan: result.parsedFloorplan,
    patients: result.patients,
    assignedRoomIds: result.assignedRoomIds,
    unassignedRoomIds: result.unassignedRoomIds,
  };

  return NextResponse.json(payload);
}

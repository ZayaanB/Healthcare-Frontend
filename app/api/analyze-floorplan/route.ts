import { NextResponse } from 'next/server';
import { runRichAnalysis } from '@/lib/analysis/pipeline-server';
import type { AnalyzeApiResponse } from '@/types/api';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  const formData = await request.formData();
  const file = formData.get('file');
  const imageHash = formData.get('imageHash');
  const useGemini = formData.get('useGemini') === 'true';

  if (!(file instanceof File) || typeof imageHash !== 'string') {
    const payload: AnalyzeApiResponse = {
      ok: false,
      mode: 'error',
      reason: 'Missing upload payload.',
    };
    return NextResponse.json(payload, { status: 400 });
  }

  const parsedFloorplan = await runRichAnalysis({
    file,
    imageHash,
    useGemini,
  });

  if (!parsedFloorplan) {
    const payload: AnalyzeApiResponse = {
      ok: false,
      mode: 'fallback-required',
      reason: 'Rich analysis is unavailable. Falling back to the browser-side heuristic pipeline.',
    };
    return NextResponse.json(payload);
  }

  const payload: AnalyzeApiResponse = {
    ok: true,
    mode: 'rich',
    parsedFloorplan,
  };
  return NextResponse.json(payload);
}

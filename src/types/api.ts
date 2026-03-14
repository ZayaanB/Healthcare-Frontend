import type { ParsedFloorplan } from '@/types/domain';

export interface AnalyzeApiSuccess {
  ok: true;
  mode: 'rich';
  parsedFloorplan: ParsedFloorplan;
}

export interface AnalyzeApiFallback {
  ok: false;
  mode: 'fallback-required';
  reason: string;
}

export interface AnalyzeApiError {
  ok: false;
  mode: 'error';
  reason: string;
}

export type AnalyzeApiResponse = AnalyzeApiSuccess | AnalyzeApiFallback | AnalyzeApiError;

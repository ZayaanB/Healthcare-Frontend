import type { AnalysisWarning } from '@/types/domain';

export function getFallbackWarnings(): AnalysisWarning[] {
  return [
    {
      id: 'fallback-analysis-active',
      level: 'warning',
      message: 'Rich analysis was unavailable, so the layout was reconstructed with a lighter heuristic fallback.',
      code: 'fallback-analysis',
    },
    {
      id: 'geometry-approximate',
      level: 'info',
      message: 'Room geometry and labels are approximate and optimized for interaction rather than metric accuracy.',
      code: 'geometry-approximate',
    },
  ];
}

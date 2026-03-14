export function stripMarkdownFences(input: string) {
  return input.replace(/^```(?:json)?/i, '').replace(/```$/i, '').trim();
}

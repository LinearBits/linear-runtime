/**
 * Shrink-only ceiling table for production TS/JS files exceeding
 * `MAX_PRODUCTION_FILE_LINES` (600 LOC) in linear-runtime.
 *
 * Re-seed with: `node scripts/check-arch.mjs --print-ratchet`
 */
export const MAX_PRODUCTION_FILE_LINES = 600;

export const FILE_SIZE_RATCHET = {
  'packages/anim-runtime/src/board/GraphBoard.tsx': 642,
  'packages/anim-runtime/src/shared/vizKit.tsx': 718,
};

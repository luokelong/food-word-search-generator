import type { DirectionMode, FoodPresetId, GridSizeId } from '../types/print';

export interface GridSizeConfig {
  id: GridSizeId;
  label: string;
  shortLabel: string;
  cols: number;
  rows: number;
  detail: string;
}

export const GRID_SIZE_CONFIGS: Record<GridSizeId, GridSizeConfig> = {
  '12x9': {
    id: '12x9',
    label: '12 × 9 Classic',
    shortLabel: '12×9',
    cols: 12,
    rows: 9,
    detail: 'Large letters · up to 12 words',
  },
  '10x10': {
    id: '10x10',
    label: '10 × 10 Compact',
    shortLabel: '10×10',
    cols: 10,
    rows: 10,
    detail: 'Beginner-friendly square grid',
  },
  '12x12': {
    id: '12x12',
    label: '12 × 12 Standard',
    shortLabel: '12×12',
    cols: 12,
    rows: 12,
    detail: 'Balanced classroom puzzle',
  },
  '15x15': {
    id: '15x15',
    label: '15 × 15 Challenge',
    shortLabel: '15×15',
    cols: 15,
    rows: 15,
    detail: 'Extra room for longer words',
  },
};

export const GRID_SIZE_ORDER: GridSizeId[] = ['12x9', '10x10', '12x12', '15x15'];

export interface DirectionModeOption {
  id: DirectionMode;
  label: string;
  shortLabel: string;
  description: string;
}

export const DIRECTION_OPTIONS: DirectionModeOption[] = [
  {
    id: 'basic',
    label: 'Horizontal & Vertical',
    shortLabel: 'Easy',
    description: 'Left-to-right and top-to-bottom only',
  },
  {
    id: 'diagonal',
    label: 'Add Diagonals',
    shortLabel: 'Medium',
    description: 'Adds forward diagonal placements',
  },
  {
    id: 'all',
    label: 'All 8 Directions',
    shortLabel: 'Hard',
    description: 'Includes backwards & reverse diagonals',
  },
];

export interface FoodPreset {
  id: Exclude<FoodPresetId, 'custom'>;
  label: string;
  defaultTitle: string;
  words: string[];
}

export const FOOD_PRESETS: FoodPreset[] = [
  {
    id: 'world-favorites',
    label: 'World Favorites',
    defaultTitle: 'FOOD',
    words: [
      'SALAD',
      'PIZZA',
      'SOUP',
      'SPAGHETTI',
      'CURRY',
      'STEAK',
      'RICE',
      'DUMPLINGS',
      'HAMBURGER',
      'SUSHI',
      'LASAGNA',
      'MEATBALLS',
    ],
  },
  {
    id: 'fruits-veggies',
    label: 'Fruits & Veggies',
    defaultTitle: 'FRUITS & VEGGIES',
    words: [
      'APPLE',
      'BANANA',
      'MANGO',
      'CARROT',
      'BROCCOLI',
      'TOMATO',
      'GRAPES',
      'PEACH',
      'SPINACH',
      'CHERRY',
      'PEPPER',
      'LEMON',
    ],
  },
  {
    id: 'breakfast-bakery',
    label: 'Breakfast & Bakery',
    defaultTitle: 'BREAKFAST',
    words: [
      'PANCAKE',
      'WAFFLE',
      'OMELET',
      'TOAST',
      'BAGEL',
      'MUFFIN',
      'CROISSANT',
      'CEREAL',
      'BACON',
      'OATMEAL',
      'DONUT',
      'BUTTER',
    ],
  },
  {
    id: 'desserts-drinks',
    label: 'Desserts & Drinks',
    defaultTitle: 'SWEET TREATS',
    words: [
      'BROWNIE',
      'COOKIE',
      'CUPCAKE',
      'PUDDING',
      'GELATO',
      'LEMONADE',
      'MILKSHAKE',
      'SMOOTHIE',
      'COCOA',
      'PRETZEL',
      'SORBET',
      'FUDGE',
    ],
  },
];

export const MAX_WORD_COUNT = 18;

export interface ParsedWordEntry {
  /** Clean display label for the word bank (uppercase letters & single spaces) */
  display: string;
  /** Pure A-Z uppercase sequence placed inside the grid */
  letters: string;
}

export interface PlacedWord {
  display: string;
  letters: string;
  startRow: number;
  startCol: number;
  endRow: number;
  endCol: number;
  dRow: number;
  dCol: number;
  colorIndex: number;
}

export interface UnplacedWord {
  display: string;
  reason: 'too-long' | 'no-space';
}

export interface WordSearchResult {
  cols: number;
  rows: number;
  grid: string[][];
  placedWords: PlacedWord[];
  unplacedWords: UnplacedWord[];
  wordBank: string[];
}

type DirectionVector = { dRow: number; dCol: number; kind: 'h' | 'v' | 'd' };

const BASIC_VECTORS: DirectionVector[] = [
  { dRow: 0, dCol: 1, kind: 'h' },
  { dRow: 1, dCol: 0, kind: 'v' },
];

const DIAGONAL_VECTORS: DirectionVector[] = [
  { dRow: 0, dCol: 1, kind: 'h' },
  { dRow: 1, dCol: 0, kind: 'v' },
  { dRow: 1, dCol: 1, kind: 'd' },
  { dRow: -1, dCol: 1, kind: 'd' },
];

const ALL_VECTORS: DirectionVector[] = [
  { dRow: 0, dCol: 1, kind: 'h' },
  { dRow: 0, dCol: -1, kind: 'h' },
  { dRow: 1, dCol: 0, kind: 'v' },
  { dRow: -1, dCol: 0, kind: 'v' },
  { dRow: 1, dCol: 1, kind: 'd' },
  { dRow: 1, dCol: -1, kind: 'd' },
  { dRow: -1, dCol: 1, kind: 'd' },
  { dRow: -1, dCol: -1, kind: 'd' },
];

// Natural English letter distribution (avoiding excessive rare letters like Q/X/Z)
const FILLER_ALPHABET =
  'AAAAAAAAABBCCDDDDEEEEEEEEEEEEFFGGGHHIIIIIIIIIJKLLLLMMNNNNNNOOOOOOOOPPRRRRRRSSSSSSTTTTTTUUUUVWYYZ';

/**
 * Mulberry32 deterministic PRNG so puzzles remain identical across title/theme/paper edits
 * and only change when the user shuffles or modifies puzzle settings.
 */
function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Parse newline- or comma-separated user words into unique uppercase A-Z entries.
 */
export function parseWordList(rawText: string): ParsedWordEntry[] {
  const tokens = rawText.split(/[\n,;]+/);
  const seen = new Set<string>();
  const entries: ParsedWordEntry[] = [];

  for (const token of tokens) {
    if (entries.length >= MAX_WORD_COUNT) {
      break;
    }
    const cleanDisplay = token
      .toUpperCase()
      .replace(/[^A-Z\s-]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    const letters = cleanDisplay.replace(/[^A-Z]/g, '');
    if (letters.length < 2 || seen.has(letters)) {
      continue;
    }
    seen.add(letters);
    entries.push({
      display: cleanDisplay,
      letters,
    });
  }

  return entries;
}

export function formatWordsText(words: string[]): string {
  return words.join('\n');
}

function getVectors(mode: DirectionMode): DirectionVector[] {
  if (mode === 'all') return ALL_VECTORS;
  if (mode === 'diagonal') return DIAGONAL_VECTORS;
  return BASIC_VECTORS;
}

function canPlaceAt(
  grid: string[][],
  rows: number,
  cols: number,
  letters: string,
  startRow: number,
  startCol: number,
  dRow: number,
  dCol: number
): { valid: boolean; overlaps: number } {
  const len = letters.length;
  const endRow = startRow + dRow * (len - 1);
  const endCol = startCol + dCol * (len - 1);
  if (endRow < 0 || endRow >= rows || endCol < 0 || endCol >= cols) {
    return { valid: false, overlaps: 0 };
  }

  let overlaps = 0;
  for (let i = 0; i < len; i += 1) {
    const r = startRow + dRow * i;
    const c = startCol + dCol * i;
    const existing = grid[r][c];
    if (existing !== '' && existing !== letters[i]) {
      return { valid: false, overlaps: 0 };
    }
    if (existing === letters[i]) {
      overlaps += 1;
    }
  }

  return { valid: true, overlaps };
}

function runPlacementAttempt(
  entries: ParsedWordEntry[],
  rows: number,
  cols: number,
  vectors: DirectionVector[],
  attemptSeed: number
): {
  grid: string[][];
  placedMap: Map<string, PlacedWord>;
  unplaced: UnplacedWord[];
  directionVariety: number;
} {
  const rng = createRng(attemptSeed);
  const grid: string[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => '')
  );

  // Place longest words first for maximum packing success, breaking ties with RNG
  const sorted = [...entries]
    .map((entry, originalIndex) => ({
      entry,
      originalIndex,
      tieBreaker: rng(),
    }))
    .sort((a, b) => {
      const diff = b.entry.letters.length - a.entry.letters.length;
      return diff !== 0 ? diff : a.tieBreaker - b.tieBreaker;
    });

  const maxSpan = Math.max(rows, cols);
  const placedMap = new Map<string, PlacedWord>();
  const unplaced: UnplacedWord[] = [];
  const dirCounts: Record<'h' | 'v' | 'd', number> = { h: 0, v: 0, d: 0 };

  for (const { entry, originalIndex } of sorted) {
    const { letters, display } = entry;
    if (letters.length > maxSpan) {
      unplaced.push({ display, reason: 'too-long' });
      continue;
    }

    const candidates: Array<{
      startRow: number;
      startCol: number;
      vector: DirectionVector;
      score: number;
    }> = [];

    for (const vector of vectors) {
      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          const check = canPlaceAt(
            grid,
            rows,
            cols,
            letters,
            r,
            c,
            vector.dRow,
            vector.dCol
          );
          if (!check.valid) {
            continue;
          }

          // Favor clean 1-2 letter intersections and balanced horizontal/vertical/diagonal mix
          const overlapBonus =
            check.overlaps === 1 ? 3.2 : check.overlaps === 2 ? 2.4 : check.overlaps > 2 ? 0.8 : 0;
          const balanceBonus = -dirCounts[vector.kind] * 0.45;
          const jitter = rng() * 2.2;
          candidates.push({
            startRow: r,
            startCol: c,
            vector,
            score: overlapBonus + balanceBonus + jitter,
          });
        }
      }
    }

    if (candidates.length === 0) {
      unplaced.push({ display, reason: 'no-space' });
      continue;
    }

    candidates.sort((a, b) => b.score - a.score);
    // Pick from top few candidates for natural variety across seeds
    const pickPool = Math.min(candidates.length, 4);
    const chosen = candidates[Math.floor(rng() * pickPool)];

    for (let i = 0; i < letters.length; i += 1) {
      const r = chosen.startRow + chosen.vector.dRow * i;
      const c = chosen.startCol + chosen.vector.dCol * i;
      grid[r][c] = letters[i];
    }

    dirCounts[chosen.vector.kind] += 1;
    placedMap.set(letters, {
      display,
      letters,
      startRow: chosen.startRow,
      startCol: chosen.startCol,
      endRow: chosen.startRow + chosen.vector.dRow * (letters.length - 1),
      endCol: chosen.startCol + chosen.vector.dCol * (letters.length - 1),
      dRow: chosen.vector.dRow,
      dCol: chosen.vector.dCol,
      colorIndex: originalIndex,
    });
  }

  // Fill empty cells deterministically with natural uppercase English letters
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      if (grid[r][c] === '') {
        const idx = Math.floor(rng() * FILLER_ALPHABET.length);
        grid[r][c] = FILLER_ALPHABET[idx];
      }
    }
  }

  const directionVariety =
    (dirCounts.h > 0 ? 1 : 0) +
    (dirCounts.v > 0 ? 1 : 0) +
    (dirCounts.d > 0 ? 1 : 0);

  return {
    grid,
    placedMap,
    unplaced,
    directionVariety,
  };
}

export function generateWordSearch(
  rawWordsText: string,
  gridSize: GridSizeId,
  directionMode: DirectionMode,
  seed: number
): WordSearchResult {
  const { cols, rows } = GRID_SIZE_CONFIGS[gridSize];
  const entries = parseWordList(rawWordsText);
  const vectors = getVectors(directionMode);
  const baseHash = hashString(
    `${gridSize}|${directionMode}|${entries.map((e) => e.letters).join(',')}|${seed}`
  );

  let bestAttempt: ReturnType<typeof runPlacementAttempt> | null = null;
  const maxAttempts = 16;

  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const attemptSeed = (baseHash + Math.imul(attempt + 1, 2654435761)) >>> 0;
    const candidate = runPlacementAttempt(entries, rows, cols, vectors, attemptSeed);

    if (
      !bestAttempt ||
      candidate.placedMap.size > bestAttempt.placedMap.size ||
      (candidate.placedMap.size === bestAttempt.placedMap.size &&
        candidate.directionVariety > bestAttempt.directionVariety)
    ) {
      bestAttempt = candidate;
    }

    const desiredVariety = directionMode === 'basic' ? 2 : 3;
    if (
      candidate.placedMap.size === entries.length &&
      candidate.directionVariety >= Math.min(desiredVariety, entries.length)
    ) {
      break;
    }
  }

  const finalAttempt =
    bestAttempt ??
    runPlacementAttempt(entries, rows, cols, vectors, baseHash || 1);

  // Preserve the user's original list order for the printable word bank & answer key
  const placedWords: PlacedWord[] = [];
  const wordBank: string[] = [];

  for (const entry of entries) {
    const placed = finalAttempt.placedMap.get(entry.letters);
    if (placed) {
      placedWords.push(placed);
      wordBank.push(placed.display);
    }
  }

  return {
    cols,
    rows,
    grid: finalAttempt.grid,
    placedWords,
    unplacedWords: finalAttempt.unplaced,
    wordBank,
  };
}

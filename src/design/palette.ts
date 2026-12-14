/**
 * "Blocks" Flat Color System, Curated Chapter Palettes, Category Colors,
 * and WCAG 2.1 Contrast Verification Utilities.
 *
 * Strictly flat saturated color fields — zero gradients, zero glow, zero grain.
 */

import type { Category } from '../../contracts/data.js';
import type { PaletteTheme } from '../../contracts/story.js';

export type RGBTuple = [number, number, number];

export const CORE_COLORS = {
  ink: '#111111',
  bone: '#F3F0E6',
  paper: '#E6E4DE',
  ghostOnInk: '#1C1C1B',
  ghostOnBone: '#DCD8CA',
  emptyCell: '#232322',
  dimCell: '#1B1B1A',
  quietCell: '#2C2C2A',
  ruleDark: '#3A3A38',
  ruleLight: '#C9C5BA',
  mutedTextOnInk: '#B8B4A9',
  mutedTextOnBone: '#4A4842',
  solar: '#B79CED',
  rose: '#E8B8F7',
  olive: '#9B86D4',
  ember: '#C084FC',
  ochre: '#C9A7F5',
  coral: '#F49BE1',
  lavender: '#D9CCFF',
  mint: '#B8C7FF',
  cobalt: '#8FA4FF',
  lime: '#D0BFFF',
  cyan: '#B5D2FF',
  peach: '#E5B8E8',
} as const;

/**
 * Parse a 6-digit or 3-digit hex color string into an [R, G, B] tuple (0..255).
 */
export function hexToRgb(hex: string): RGBTuple {
  const clean = hex.replace(/^#/, '').trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0]! + clean[0]!, 16);
    const g = parseInt(clean[1]! + clean[1]!, 16);
    const b = parseInt(clean[2]! + clean[2]!, 16);
    return [r, g, b];
  }
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return [r, g, b];
}

/**
 * Convert an [R, G, B] tuple (0..255) to a #RRGGBB hex string.
 */
export function rgbToHex(rgb: Readonly<RGBTuple>): string {
  const clampByte = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    clampByte(rgb[0]).toString(16).padStart(2, '0').toUpperCase() +
    clampByte(rgb[1]).toString(16).padStart(2, '0').toUpperCase() +
    clampByte(rgb[2]).toString(16).padStart(2, '0').toUpperCase()
  );
}

/**
 * Linearly interpolate between two RGB tuples.
 */
export function mixRgb(a: Readonly<RGBTuple>, b: Readonly<RGBTuple>, t: number): RGBTuple {
  const clamped = Math.max(0, Math.min(1, t));
  return [
    a[0] + (b[0] - a[0]) * clamped,
    a[1] + (b[1] - a[1]) * clamped,
    a[2] + (b[2] - a[2]) * clamped,
  ];
}

/**
 * Compute WCAG 2.1 relative luminance (0.0 for pure black, 1.0 for pure white).
 */
export function getRelativeLuminance(hexOrRgb: string | Readonly<RGBTuple>): number {
  const [r, g, b] = typeof hexOrRgb === 'string' ? hexToRgb(hexOrRgb) : hexOrRgb;
  const toLinear = (channel: number): number => {
    const sRGB = channel / 255;
    return sRGB <= 0.04045 ? sRGB / 12.92 : Math.pow((sRGB + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

/**
 * Compute WCAG 2.1 contrast ratio between two colors (range 1.0 .. 21.0).
 */
export function getContrastRatio(
  fg: string | Readonly<RGBTuple>,
  bg: string | Readonly<RGBTuple>
): number {
  const l1 = getRelativeLuminance(fg);
  const l2 = getRelativeLuminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Verify whether a foreground/background pair meets WCAG AA contrast (default >= 4.5).
 */
export function meetsContrastAA(
  fg: string | Readonly<RGBTuple>,
  bg: string | Readonly<RGBTuple>,
  minRatio = 4.5
): boolean {
  return getContrastRatio(fg, bg) >= minRatio;
}

/**
 * Category metadata and high-contrast flat colors for all 17 canonical categories.
 * Every category color is chosen so that `getContrastRatio(color, '#111111') >= 4.5`.
 */
export interface CategoryMeta {
  id: Category;
  label: string;
  shortLabel: string;
  color: string;
  rgb: RGBTuple;
  textColor: string;
}

export const CATEGORY_COLORS: Record<Category, string> = {
  groceries: '#9B86D4', // Dusty Lavender
  'eating out': '#F49BE1', // Orchid Mauve
  takeaway: '#E09CF2', // Soft Magenta
  coffee: '#C9A7F5', // Wisteria
  transport: '#D9CCFF', // Pale Lilac
  travel: '#8FA4FF', // Periwinkle Indigo
  shopping: '#E8B8F7', // Orchid Pink
  fun: '#B79CED', // Lavender Purple
  subscriptions: '#B5D2FF', // Mist Blue
  bills: '#B8C7FF', // Soft Periwinkle
  rent: '#D0BFFF', // Light Iris
  health: '#A8B8F8', // Cornflower
  gifts: '#E5B8E8', // Blush Lavender
  fees: '#CFCAD8', // Stone Lavender
  savings: '#A6C8FF', // Sky Periwinkle
  transfers: '#AEA8B8', // Neutral Lavender Grey
  income: '#C084FC', // Electric Purple
};

export const CATEGORY_LABELS: Record<Category, string> = {
  groceries: 'Groceries',
  'eating out': 'Eating out',
  takeaway: 'Takeaway',
  coffee: 'Coffee',
  transport: 'Transport',
  travel: 'Travel',
  shopping: 'Shopping',
  fun: 'Fun',
  subscriptions: 'Subscriptions',
  bills: 'Bills',
  rent: 'Rent',
  health: 'Health',
  gifts: 'Gifts',
  fees: 'Fees',
  savings: 'Savings',
  transfers: 'Transfers',
  income: 'Income',
};

export const CATEGORY_META: Record<Category, CategoryMeta> = Object.fromEntries(
  (Object.keys(CATEGORY_COLORS) as Category[]).map((cat) => {
    const color = CATEGORY_COLORS[cat];
    return [
      cat,
      {
        id: cat,
        label: CATEGORY_LABELS[cat],
        shortLabel: CATEGORY_LABELS[cat].toUpperCase(),
        color,
        rgb: hexToRgb(color),
        textColor: CORE_COLORS.ink,
      },
    ];
  })
) as Record<Category, CategoryMeta>;

/**
 * 5-step intensity ramp for the 53×7 contribution grid (quiet -> loud),
 * matching the Blocks v2 visual direction.
 */
export const GRID_INTENSITY_STEPS_RGB: readonly RGBTuple[] = [
  hexToRgb('#2C2C2A'), // Step 0: Quiet / near-zero
  mixRgb(hexToRgb('#262626'), hexToRgb(CORE_COLORS.solar), 0.3), // Step 1: Low
  mixRgb(hexToRgb('#262626'), hexToRgb(CORE_COLORS.solar), 0.62), // Step 2: Medium
  hexToRgb(CORE_COLORS.solar), // Step 3: High (Solar Yellow)
  hexToRgb(CORE_COLORS.bone), // Step 4: Loudest (Warm Bone)
];

export const GRID_INTENSITY_STEPS_HEX: readonly string[] = GRID_INTENSITY_STEPS_RGB.map(rgbToHex);

/**
 * Compute the 0..4 intensity bucket for a day's spend relative to the p97 threshold.
 */
export function getIntensityBucket(spendMinor: number, p97Minor: number): 0 | 1 | 2 | 3 | 4 {
  if (spendMinor <= 0 || p97Minor <= 0) return 0;
  const v = Math.min(1, Math.sqrt(spendMinor / p97Minor));
  if (v < 0.14) return 0;
  if (v < 0.36) return 1;
  if (v < 0.6) return 2;
  if (v < 0.82) return 3;
  return 4;
}

/**
 * 9 Curated Flat "Blocks" Palettes for Chapters.
 * Every foreground/background pair is verified to have WCAG contrast >= 4.5.
 */
export const PALETTES: Record<string, PaletteTheme> = {
  ink_solar: {
    id: 'ink_solar',
    name: 'Ink & Lavender Purple',
    bg: '#111111',
    fg: '#F3F0E6',
    accent: '#B79CED',
    secondary: '#C084FC',
    muted: '#B8B4A9',
    blocks: {
      primary: { bg: '#B79CED', fg: '#111111' },
      secondary: { bg: '#E8B8F7', fg: '#111111' },
      tertiary: { bg: '#C084FC', fg: '#111111' },
      quaternary: { bg: '#D9CCFF', fg: '#111111' },
    },
  },
  solar_ember: {
    id: 'solar_ember',
    name: 'Lavender & Electric Violet',
    bg: '#111111',
    fg: '#F3F0E6',
    accent: '#B79CED',
    secondary: '#C084FC',
    muted: '#B8B4A9',
    blocks: {
      primary: { bg: '#B79CED', fg: '#111111' },
      secondary: { bg: '#C084FC', fg: '#111111' },
      tertiary: { bg: '#E8B8F7', fg: '#111111' },
      quaternary: { bg: '#D9CCFF', fg: '#111111' },
    },
  },
  ink_rose: {
    id: 'ink_rose',
    name: 'Ink & Orchid Matrix',
    bg: '#111111',
    fg: '#F3F0E6',
    accent: '#E8B8F7',
    secondary: '#B79CED',
    muted: '#B8B4A9',
    blocks: {
      primary: { bg: '#E8B8F7', fg: '#111111' },
      secondary: { bg: '#B79CED', fg: '#111111' },
      tertiary: { bg: '#B8C7FF', fg: '#111111' },
      quaternary: { bg: '#8FA4FF', fg: '#111111' },
    },
  },
  paper_studio: {
    id: 'paper_studio',
    name: 'Warm Bone & Violet Ink',
    bg: '#111111',
    fg: '#F3F0E6',
    accent: '#C084FC',
    secondary: '#9B86D4',
    muted: '#B8B4A9',
    blocks: {
      primary: { bg: '#F3F0E6', fg: '#111111' },
      secondary: { bg: '#C084FC', fg: '#111111' },
      tertiary: { bg: '#9B86D4', fg: '#111111' },
      quaternary: { bg: '#B79CED', fg: '#111111' },
    },
  },
  olive_lime: {
    id: 'olive_lime',
    name: 'Iris & Pale Lilac',
    bg: '#111111',
    fg: '#F3F0E6',
    accent: '#D0BFFF',
    secondary: '#9B86D4',
    muted: '#B8B4A9',
    blocks: {
      primary: { bg: '#D0BFFF', fg: '#111111' },
      secondary: { bg: '#9B86D4', fg: '#111111' },
      tertiary: { bg: '#C9A7F5', fg: '#111111' },
      quaternary: { bg: '#B8C7FF', fg: '#111111' },
    },
  },
  lavender_night: {
    id: 'lavender_night',
    name: 'Lavender & Orchid Night',
    bg: '#111111',
    fg: '#F3F0E6',
    accent: '#D9CCFF',
    secondary: '#E8B8F7',
    muted: '#B8B4A9',
    blocks: {
      primary: { bg: '#D9CCFF', fg: '#111111' },
      secondary: { bg: '#E8B8F7', fg: '#111111' },
      tertiary: { bg: '#B79CED', fg: '#111111' },
      quaternary: { bg: '#F49BE1', fg: '#111111' },
    },
  },
  cobalt_bone: {
    id: 'cobalt_bone',
    name: 'Periwinkle & Bone',
    bg: '#111111',
    fg: '#F3F0E6',
    accent: '#8FA4FF',
    secondary: '#B79CED',
    muted: '#B8B4A9',
    blocks: {
      primary: { bg: '#8FA4FF', fg: '#111111' },
      secondary: { bg: '#F3F0E6', fg: '#111111' },
      tertiary: { bg: '#B79CED', fg: '#111111' },
      quaternary: { bg: '#B8C7FF', fg: '#111111' },
    },
  },
  crimson_ink: {
    id: 'crimson_ink',
    name: 'Mauve & Wisteria',
    bg: '#111111',
    fg: '#F3F0E6',
    accent: '#F49BE1',
    secondary: '#C9A7F5',
    muted: '#B8B4A9',
    blocks: {
      primary: { bg: '#F49BE1', fg: '#111111' },
      secondary: { bg: '#C9A7F5', fg: '#111111' },
      tertiary: { bg: '#B79CED', fg: '#111111' },
      quaternary: { bg: '#F3F0E6', fg: '#111111' },
    },
  },
  mint_obsidian: {
    id: 'mint_obsidian',
    name: 'Periwinkle & Obsidian',
    bg: '#111111',
    fg: '#F3F0E6',
    accent: '#B8C7FF',
    secondary: '#B79CED',
    muted: '#B8B4A9',
    blocks: {
      primary: { bg: '#B8C7FF', fg: '#111111' },
      secondary: { bg: '#B79CED', fg: '#111111' },
      tertiary: { bg: '#D9CCFF', fg: '#111111' },
      quaternary: { bg: '#C084FC', fg: '#111111' },
    },
  },
};

export const PALETTE_LIST: readonly PaletteTheme[] = Object.values(PALETTES);

/**
 * Retrieve a PaletteTheme by ID, falling back to `ink_solar` if unknown.
 */
export function getPaletteById(paletteId?: string): PaletteTheme {
  if (paletteId && PALETTES[paletteId]) {
    return PALETTES[paletteId]!;
  }
  return PALETTES.ink_solar!;
}

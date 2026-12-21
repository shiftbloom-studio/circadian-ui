import { CircadianTokens } from "./types";

export interface ContrastOptions {
  minimumRatio: number;
  preferPreserveHue: boolean;
  maxIterations: number;
}

const clamp = (value: number, min = 0, max = 100) => Math.min(max, Math.max(min, value));

const parseHsl = (value: string): [number, number, number] => {
  const [h, s, l] = value.split(" ");
  return [Number(h), Number(s.replace("%", "")) / 100, Number(l.replace("%", "")) / 100];
};

const hslToRgb = (h: number, s: number, l: number): [number, number, number] => {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;

  if (h >= 0 && h < 60) {
    r = c;
    g = x;
  } else if (h < 120) {
    r = x;
    g = c;
  } else if (h < 180) {
    g = c;
    b = x;
  } else if (h < 240) {
    g = x;
    b = c;
  } else if (h < 300) {
    r = x;
    b = c;
  } else {
    r = c;
    b = x;
  }

  return [r + m, g + m, b + m];
};

const relativeLuminance = (hsl: string): number => {
  const [h, s, l] = parseHsl(hsl);
  const [r, g, b] = hslToRgb(h, s, l).map((channel) => {
    const linear = channel <= 0.03928 ? channel / 12.92 : Math.pow((channel + 0.055) / 1.055, 2.4);
    return linear;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

export const contrastRatio = (foreground: string, background: string): number => {
  const lum1 = relativeLuminance(foreground);
  const lum2 = relativeLuminance(background);
  const lighter = Math.max(lum1, lum2);
  const darker = Math.min(lum1, lum2);
  return (lighter + 0.05) / (darker + 0.05);
};

const adjustLightness = (value: string, delta: number): string => {
  const [h, s, l] = value.split(" ");
  const lightness = clamp(Number(l.replace("%", "")) + delta);
  return `${h} ${s} ${lightness}%`;
};

const lightnessStep = 2;

const moveUntilReadable = (
  value: string,
  other: string,
  step: number,
  options: ContrastOptions
): string => {
  let current = value;
  for (let i = 0; i < options.maxIterations; i += 1) {
    if (contrastRatio(current, other) >= options.minimumRatio) {
      return current;
    }
    current = adjustLightness(current, step);
  }
  return current;
};

const black = "0 0% 0%";
const white = "0 0% 100%";

interface Pair {
  background: string;
  foreground: string;
}

/**
 * Moves the foreground away from the background. Text that is already white or
 * black can run out of room before it reaches the ratio. Then a fill (accent,
 * destructive) moves instead, so a red button keeps its white label. Page
 * surfaces never move; their text switches to the other end of the scale.
 */
const ensurePairContrast = (
  background: string,
  foreground: string,
  options: ContrastOptions,
  isFill = false
): Pair => {
  const isReadable = (fg: string, bg: string) => contrastRatio(fg, bg) >= options.minimumRatio;
  if (isReadable(foreground, background)) {
    return { background, foreground };
  }

  const moveDarker = relativeLuminance(foreground) < relativeLuminance(background);
  const step = moveDarker ? -lightnessStep : lightnessStep;
  const limit = moveDarker ? black : white;

  if (isReadable(limit, background)) {
    return { background, foreground: moveUntilReadable(foreground, background, step, options) };
  }

  if (isFill) {
    const fill = moveUntilReadable(background, limit, -step, options);
    if (isReadable(limit, fill)) {
      return { background: fill, foreground: limit };
    }
  }

  const opposite = moveDarker ? white : black;
  const best =
    contrastRatio(opposite, background) > contrastRatio(limit, background) ? opposite : limit;
  return { background, foreground: best };
};

export const ensureContrast = (
  tokens: CircadianTokens,
  options: ContrastOptions
): CircadianTokens => {
  const accent = ensurePairContrast(tokens.accent, tokens.accentFg, options, true);
  const destructive = ensurePairContrast(tokens.destructive, tokens.destructiveFg, options, true);
  return {
    ...tokens,
    fg: ensurePairContrast(tokens.bg, tokens.fg, options).foreground,
    mutedFg: ensurePairContrast(tokens.muted, tokens.mutedFg, options).foreground,
    cardFg: ensurePairContrast(tokens.card, tokens.cardFg, options).foreground,
    accent: accent.background,
    accentFg: accent.foreground,
    destructive: destructive.background,
    destructiveFg: destructive.foreground
  };
};

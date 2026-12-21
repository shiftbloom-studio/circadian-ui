import { contrastRatio, ensureContrast } from "../src/core/contrast";
import { defaultAccessibility, defaultColorSchemeBias } from "../src/core/resolve";
import { applyColorSchemeBias, defaultTokens } from "../src/core/tokens";
import type { CircadianTokens, Phase } from "../src/core/types";

const baseTokens = {
  bg: "0 0% 100%",
  fg: "0 0% 90%",
  muted: "0 0% 96%",
  mutedFg: "0 0% 86%",
  card: "0 0% 100%",
  cardFg: "0 0% 92%",
  border: "0 0% 80%",
  ring: "0 0% 40%",
  accent: "0 0% 96%",
  accentFg: "0 0% 85%",
  destructive: "0 70% 50%",
  destructiveFg: "0 0% 100%"
};

describe("ensureContrast", () => {
  it("raises contrast for foreground pairs", () => {
    const adjusted = ensureContrast(baseTokens, {
      minimumRatio: 4.5,
      preferPreserveHue: true,
      maxIterations: 40
    });

    expect(contrastRatio(adjusted.fg, adjusted.bg)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(adjusted.cardFg, adjusted.card)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(adjusted.mutedFg, adjusted.muted)).toBeGreaterThanOrEqual(4.5);
  });
});

describe("default tokens", () => {
  const phases = Object.keys(defaultTokens) as Phase[];
  const pairs: [keyof CircadianTokens, keyof CircadianTokens][] = [
    ["bg", "fg"],
    ["muted", "mutedFg"],
    ["card", "cardFg"],
    ["accent", "accentFg"],
    ["destructive", "destructiveFg"]
  ];

  // The inline script and the Tailwind plugin ship these without ensureContrast.
  it.each(phases)("are readable as shipped in %s", (phase) => {
    const tokens = defaultTokens[phase];
    for (const [bg, fg] of pairs) {
      expect(contrastRatio(tokens[fg], tokens[bg])).toBeGreaterThanOrEqual(4.5);
    }
  });

  it.each(
    phases.flatMap((phase) =>
      (["no-preference", "light", "dark"] as const).flatMap((scheme) =>
        [4.5, 7].map((minimumRatio) => ({ phase, scheme, minimumRatio }))
      )
    )
  )("reach $minimumRatio in $phase with scheme $scheme", ({ phase, scheme, minimumRatio }) => {
    const biased = applyColorSchemeBias(defaultTokens[phase], scheme, defaultColorSchemeBias);
    const tokens = ensureContrast(biased, { ...defaultAccessibility, minimumRatio });
    for (const [bg, fg] of pairs) {
      expect(contrastRatio(tokens[fg], tokens[bg])).toBeGreaterThanOrEqual(minimumRatio);
    }
  });
});

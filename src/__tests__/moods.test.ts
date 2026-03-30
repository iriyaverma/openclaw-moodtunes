import { describe, it, expect } from "vitest";
import { resolveMood, listMoods, getMoodAliases, MOOD_PROFILES } from "../moods.js";

describe("MOOD_PROFILES", () => {
  it("has at least 10 moods", () => {
    expect(MOOD_PROFILES.length).toBeGreaterThanOrEqual(10);
  });

  it("every mood has unique id", () => {
    const ids = MOOD_PROFILES.map((p) => p.mood);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("every mood has genres, energy, valence, and description", () => {
    for (const p of MOOD_PROFILES) {
      expect(p.genres.length).toBeGreaterThan(0);
      expect(p.energy.min).toBeLessThanOrEqual(p.energy.max);
      expect(p.valence.min).toBeLessThanOrEqual(p.valence.max);
      expect(p.description.length).toBeGreaterThan(5);
    }
  });

  it("energy and valence values are between 0 and 1", () => {
    for (const p of MOOD_PROFILES) {
      expect(p.energy.min).toBeGreaterThanOrEqual(0);
      expect(p.energy.max).toBeLessThanOrEqual(1);
      expect(p.valence.min).toBeGreaterThanOrEqual(0);
      expect(p.valence.max).toBeLessThanOrEqual(1);
    }
  });
});

describe("resolveMood", () => {
  it("resolves direct mood names", () => {
    expect(resolveMood("happy")?.mood).toBe("happy");
    expect(resolveMood("sad")?.mood).toBe("sad");
    expect(resolveMood("chill")?.mood).toBe("chill");
    expect(resolveMood("workout")?.mood).toBe("workout");
  });

  it("is case insensitive", () => {
    expect(resolveMood("HAPPY")?.mood).toBe("happy");
    expect(resolveMood("Chill")?.mood).toBe("chill");
  });

  it("resolves aliases", () => {
    expect(resolveMood("joyful")?.mood).toBe("happy");
    expect(resolveMood("depressed")?.mood).toBe("sad");
    expect(resolveMood("pumped")?.mood).toBe("energetic");
    expect(resolveMood("relaxed")?.mood).toBe("chill");
    expect(resolveMood("furious")?.mood).toBe("angry");
    expect(resolveMood("studying")?.mood).toBe("focused");
    expect(resolveMood("gym")?.mood).toBe("workout");
    expect(resolveMood("bedtime")?.mood).toBe("sleepy");
  });

  it("resolves partial matches in phrases", () => {
    expect(resolveMood("I'm feeling pumped")?.mood).toBe("energetic");
    expect(resolveMood("need to focus")?.mood).toBe("focused");
    expect(resolveMood("going to the gym")?.mood).toBe("workout");
  });

  it("returns undefined for unrecognized input", () => {
    expect(resolveMood("asdfghjkl")).toBeUndefined();
    expect(resolveMood("")).toBeUndefined();
  });
});

describe("listMoods", () => {
  it("returns all moods with descriptions and genres", () => {
    const moods = listMoods();
    expect(moods.length).toBe(MOOD_PROFILES.length);
    for (const m of moods) {
      expect(m.mood).toBeTruthy();
      expect(m.description).toBeTruthy();
      expect(m.genres.length).toBeGreaterThan(0);
    }
  });
});

describe("getMoodAliases", () => {
  it("returns aliases for happy", () => {
    const aliases = getMoodAliases("happy");
    expect(aliases).toContain("joyful");
    expect(aliases).toContain("cheerful");
    expect(aliases).toContain("excited");
  });

  it("returns empty array for mood with no aliases", () => {
    const aliases = getMoodAliases("nonexistent");
    expect(aliases).toHaveLength(0);
  });
});

import { describe, it, expect } from "vitest";
import { buildRecommendationParams } from "../spotify.js";
import type { MoodProfile } from "../types.js";

describe("buildRecommendationParams", () => {
  const happyProfile: MoodProfile = {
    mood: "happy",
    genres: ["pop", "dance", "happy"],
    energy: { min: 0.6, max: 1.0 },
    valence: { min: 0.7, max: 1.0 },
    danceability: { min: 0.6, max: 1.0 },
    description: "Upbeat tracks",
  };

  it("uses midpoint of energy and valence ranges", () => {
    const params = buildRecommendationParams(happyProfile, 5);
    expect(params.targetEnergy).toBe(0.8);
    expect(params.targetValence).toBe(0.85);
    expect(params.minEnergy).toBe(0.6);
    expect(params.maxEnergy).toBe(1.0);
  });

  it("passes genres as seed genres (max 5)", () => {
    const params = buildRecommendationParams(happyProfile, 5);
    expect(params.seedGenres).toEqual(["pop", "dance", "happy"]);
  });

  it("sets danceability when profile has it", () => {
    const params = buildRecommendationParams(happyProfile, 5);
    expect(params.targetDanceability).toBe(0.8);
  });

  it("does not set danceability when profile lacks it", () => {
    const noDance: MoodProfile = {
      mood: "sad",
      genres: ["acoustic"],
      energy: { min: 0.1, max: 0.4 },
      valence: { min: 0.0, max: 0.3 },
      description: "Sad",
    };
    const params = buildRecommendationParams(noDance, 5);
    expect(params.targetDanceability).toBeUndefined();
  });

  it("sets tempo when profile has it", () => {
    const withTempo: MoodProfile = {
      mood: "energetic",
      genres: ["edm"],
      energy: { min: 0.8, max: 1.0 },
      valence: { min: 0.5, max: 1.0 },
      tempo: { min: 120, max: 180 },
      description: "High energy",
    };
    const params = buildRecommendationParams(withTempo, 10);
    expect(params.targetTempo).toBe(150);
  });

  it("respects the limit parameter", () => {
    const params = buildRecommendationParams(happyProfile, 15);
    expect(params.limit).toBe(15);
  });

  it("caps seed genres at 5", () => {
    const manyGenres: MoodProfile = {
      mood: "test",
      genres: ["a", "b", "c", "d", "e", "f", "g"],
      energy: { min: 0, max: 1 },
      valence: { min: 0, max: 1 },
      description: "test",
    };
    const params = buildRecommendationParams(manyGenres, 5);
    expect(params.seedGenres).toHaveLength(5);
  });
});

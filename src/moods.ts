import type { MoodProfile } from "./types.js";

export const MOOD_PROFILES: MoodProfile[] = [
  {
    mood: "happy",
    genres: ["pop", "dance", "happy"],
    energy: { min: 0.6, max: 1.0 },
    valence: { min: 0.7, max: 1.0 },
    danceability: { min: 0.6, max: 1.0 },
    description: "Upbeat, cheerful, feel-good tracks",
  },
  {
    mood: "sad",
    genres: ["acoustic", "indie", "singer-songwriter"],
    energy: { min: 0.1, max: 0.4 },
    valence: { min: 0.0, max: 0.3 },
    acousticness: { min: 0.5, max: 1.0 },
    description: "Melancholic, emotional, introspective songs",
  },
  {
    mood: "energetic",
    genres: ["edm", "dance", "electronic"],
    energy: { min: 0.8, max: 1.0 },
    valence: { min: 0.5, max: 1.0 },
    danceability: { min: 0.7, max: 1.0 },
    tempo: { min: 120, max: 180 },
    description: "High-energy bangers to get you moving",
  },
  {
    mood: "chill",
    genres: ["chill", "ambient", "lo-fi"],
    energy: { min: 0.1, max: 0.4 },
    valence: { min: 0.3, max: 0.6 },
    acousticness: { min: 0.3, max: 0.8 },
    tempo: { min: 60, max: 110 },
    description: "Relaxed, laid-back vibes for unwinding",
  },
  {
    mood: "angry",
    genres: ["metal", "hard-rock", "punk"],
    energy: { min: 0.8, max: 1.0 },
    valence: { min: 0.0, max: 0.4 },
    tempo: { min: 100, max: 180 },
    description: "Aggressive, intense tracks to let it out",
  },
  {
    mood: "romantic",
    genres: ["r-n-b", "soul", "jazz"],
    energy: { min: 0.2, max: 0.6 },
    valence: { min: 0.4, max: 0.8 },
    acousticness: { min: 0.3, max: 0.7 },
    tempo: { min: 60, max: 120 },
    description: "Smooth, warm, romantic tunes",
  },
  {
    mood: "focused",
    genres: ["classical", "ambient", "study"],
    energy: { min: 0.1, max: 0.4 },
    valence: { min: 0.2, max: 0.5 },
    acousticness: { min: 0.4, max: 1.0 },
    tempo: { min: 60, max: 120 },
    description: "Calm, instrumental music for deep work",
  },
  {
    mood: "party",
    genres: ["dance", "pop", "hip-hop"],
    energy: { min: 0.7, max: 1.0 },
    valence: { min: 0.6, max: 1.0 },
    danceability: { min: 0.7, max: 1.0 },
    tempo: { min: 110, max: 150 },
    description: "Party anthems and dance floor fillers",
  },
  {
    mood: "nostalgic",
    genres: ["indie", "folk", "classic-rock"],
    energy: { min: 0.3, max: 0.6 },
    valence: { min: 0.3, max: 0.6 },
    acousticness: { min: 0.3, max: 0.7 },
    description: "Throwback vibes and warm memories",
  },
  {
    mood: "anxious",
    genres: ["ambient", "new-age", "classical"],
    energy: { min: 0.05, max: 0.3 },
    valence: { min: 0.2, max: 0.5 },
    acousticness: { min: 0.6, max: 1.0 },
    tempo: { min: 50, max: 90 },
    description: "Soothing sounds to ease anxiety",
  },
  {
    mood: "confident",
    genres: ["hip-hop", "rap", "pop"],
    energy: { min: 0.6, max: 0.9 },
    valence: { min: 0.5, max: 0.9 },
    danceability: { min: 0.5, max: 0.9 },
    description: "Bold, empowering tracks that boost confidence",
  },
  {
    mood: "melancholy",
    genres: ["indie", "alternative", "piano"],
    energy: { min: 0.1, max: 0.4 },
    valence: { min: 0.1, max: 0.3 },
    acousticness: { min: 0.4, max: 0.9 },
    description: "Beautifully sad, bittersweet melodies",
  },
  {
    mood: "workout",
    genres: ["edm", "hip-hop", "rock"],
    energy: { min: 0.8, max: 1.0 },
    valence: { min: 0.4, max: 0.9 },
    danceability: { min: 0.5, max: 1.0 },
    tempo: { min: 130, max: 180 },
    description: "High-BPM tracks to fuel your workout",
  },
  {
    mood: "sleepy",
    genres: ["ambient", "new-age", "classical"],
    energy: { min: 0.0, max: 0.2 },
    valence: { min: 0.1, max: 0.4 },
    acousticness: { min: 0.7, max: 1.0 },
    tempo: { min: 40, max: 80 },
    description: "Gentle, quiet music to drift off to sleep",
  },
];

const MOOD_ALIASES: Record<string, string> = {
  joyful: "happy",
  cheerful: "happy",
  excited: "happy",
  ecstatic: "happy",
  depressed: "sad",
  heartbroken: "sad",
  crying: "sad",
  down: "sad",
  pumped: "energetic",
  hyped: "energetic",
  fired: "energetic",
  "fired up": "energetic",
  relaxed: "chill",
  calm: "chill",
  peaceful: "chill",
  "laid back": "chill",
  lofi: "chill",
  "lo-fi": "chill",
  furious: "angry",
  mad: "angry",
  rage: "angry",
  frustrated: "angry",
  love: "romantic",
  "in love": "romantic",
  passionate: "romantic",
  sensual: "romantic",
  studying: "focused",
  working: "focused",
  productive: "focused",
  focus: "focused",
  concentrate: "focused",
  concentration: "focused",
  celebration: "party",
  celebrating: "party",
  "turn up": "party",
  lit: "party",
  throwback: "nostalgic",
  "missing someone": "nostalgic",
  memories: "nostalgic",
  stressed: "anxious",
  nervous: "anxious",
  worried: "anxious",
  overwhelmed: "anxious",
  powerful: "confident",
  boss: "confident",
  swagger: "confident",
  empowered: "confident",
  bittersweet: "melancholy",
  longing: "melancholy",
  wistful: "melancholy",
  gym: "workout",
  running: "workout",
  exercise: "workout",
  training: "workout",
  tired: "sleepy",
  exhausted: "sleepy",
  bedtime: "sleepy",
  "winding down": "sleepy",
};

export function resolveMood(input: string): MoodProfile | undefined {
  const normalized = input.toLowerCase().trim();

  const direct = MOOD_PROFILES.find((p) => p.mood === normalized);
  if (direct) return direct;

  const alias = MOOD_ALIASES[normalized];
  if (alias) return MOOD_PROFILES.find((p) => p.mood === alias);

  for (const [key, value] of Object.entries(MOOD_ALIASES)) {
    if (normalized.includes(key)) {
      return MOOD_PROFILES.find((p) => p.mood === value);
    }
  }

  for (const profile of MOOD_PROFILES) {
    if (normalized.includes(profile.mood)) return profile;
  }

  return undefined;
}

export function listMoods(): Array<{ mood: string; description: string; genres: string[] }> {
  return MOOD_PROFILES.map((p) => ({
    mood: p.mood,
    description: p.description,
    genres: p.genres,
  }));
}

export function getMoodAliases(mood: string): string[] {
  return Object.entries(MOOD_ALIASES)
    .filter(([, v]) => v === mood)
    .map(([k]) => k);
}

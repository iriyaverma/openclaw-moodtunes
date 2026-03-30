import { definePluginEntry } from "openclaw/plugin-sdk/plugin-entry";
import { Type } from "@sinclair/typebox";
import { registerMoodtunesCli } from "./src/cli.js";
import type { PluginConfig } from "./src/types.js";

export default definePluginEntry({
  id: "moodtunes",
  name: "MoodTunes",
  description: "Tell OpenClaw your mood and get Spotify music recommendations.",

  register(api) {
    const cfg = api.pluginConfig as PluginConfig;
    const defaultCount = cfg.defaultTrackCount ?? 5;

    api.registerCli(
      ({ program }) => registerMoodtunesCli({ program }),
      { commands: ["moodtunes"] },
    );

    if (api.registrationMode === "cli-metadata") return;

    function ensureCredentials() {
      const clientId = cfg.spotifyClientId;
      const clientSecret = cfg.spotifyClientSecret;
      if (!clientId || !clientSecret) {
        return null;
      }
      return { clientId, clientSecret };
    }

    // ── Tool: mood_play ─────────────────────────────────────────────
    api.registerTool({
      name: "mood_play",
      description:
        "Get music recommendations based on your mood. Just say how you're feeling " +
        "(happy, sad, chill, energetic, angry, romantic, focused, party, nostalgic, " +
        "anxious, confident, melancholy, workout, sleepy) and get Spotify tracks that match.",
      parameters: Type.Object({
        mood: Type.String({ description: "How you're feeling (e.g. 'happy', 'chill', 'workout', 'sad', or natural phrases like 'feeling pumped', 'need to focus')" }),
        count: Type.Optional(Type.Number({ description: `Number of tracks (default: ${defaultCount})`, minimum: 1, maximum: 20 })),
      }),
      async execute(_id, params) {
        const creds = ensureCredentials();
        if (!creds) {
          return {
            content: [{
              type: "text",
              text: "Spotify credentials not configured. Set `spotifyClientId` and `spotifyClientSecret` in the moodtunes plugin config.\n\nGet free credentials at https://developer.spotify.com/dashboard — create an app and copy the Client ID and Secret.",
            }],
          };
        }

        const { resolveMood } = await import("./src/moods.js");
        const profile = resolveMood(params.mood);
        if (!profile) {
          const { listMoods } = await import("./src/moods.js");
          const available = listMoods().map((m) => m.mood).join(", ");
          return {
            content: [{
              type: "text",
              text: `I don't recognize the mood "${params.mood}". Try one of these: ${available}`,
            }],
          };
        }

        const { searchTracksByMood } = await import("./src/spotify.js");
        const count = params.count ?? defaultCount;

        try {
          const tracks = await searchTracksByMood(creds.clientId, creds.clientSecret, profile, count);

          if (tracks.length === 0) {
            return {
              content: [{ type: "text", text: `No tracks found for mood "${profile.mood}". Try a different mood.` }],
            };
          }

          const lines = [
            `## 🎵 ${profile.mood.charAt(0).toUpperCase() + profile.mood.slice(1)} Vibes`,
            "",
            `*${profile.description}*`,
            `Genres: ${profile.genres.join(", ")}`,
            "",
            "| # | Track | Artist | Album | Link |",
            "| --- | --- | --- | --- | --- |",
          ];

          for (const [i, t] of tracks.entries()) {
            const mins = Math.floor(t.durationMs / 60000);
            const secs = Math.floor((t.durationMs % 60000) / 1000).toString().padStart(2, "0");
            lines.push(`| ${i + 1} | ${t.name} | ${t.artist} | ${t.album} | [Play](${t.url}) |`);
          }

          lines.push("", `*${tracks.length} tracks recommended for your ${profile.mood} mood*`);

          return { content: [{ type: "text", text: lines.join("\n") }] };
        } catch (err) {
          return {
            content: [{
              type: "text",
              text: `Spotify API error: ${err instanceof Error ? err.message : String(err)}`,
            }],
          };
        }
      },
    });

    // ── Tool: mood_list ─────────────────────────────────────────────
    api.registerTool({
      name: "mood_list",
      description: "List all supported moods with their descriptions and matching genres.",
      parameters: Type.Object({}),
      async execute() {
        const { listMoods, getMoodAliases } = await import("./src/moods.js");
        const moods = listMoods();

        const lines = [
          "## Supported Moods",
          "",
          "| Mood | Genres | Also works with | Description |",
          "| --- | --- | --- | --- |",
        ];

        for (const m of moods) {
          const aliases = getMoodAliases(m.mood).slice(0, 4);
          lines.push(`| **${m.mood}** | ${m.genres.join(", ")} | ${aliases.join(", ") || "—"} | ${m.description} |`);
        }

        lines.push("", 'Just say your mood naturally — *"I\'m feeling chill"*, *"pumped for the gym"*, *"need to focus"* — and I\'ll find the right music.');

        return { content: [{ type: "text", text: lines.join("\n") }] };
      },
    });

    // ── Tool: mood_mix ──────────────────────────────────────────────
    api.registerTool({
      name: "mood_mix",
      description:
        "Get a custom mix by blending two moods together. " +
        "Example: 'Mix chill and romantic' or 'blend happy with nostalgic'.",
      parameters: Type.Object({
        mood1: Type.String({ description: "First mood" }),
        mood2: Type.String({ description: "Second mood to blend with" }),
        count: Type.Optional(Type.Number({ description: `Number of tracks (default: ${defaultCount})`, minimum: 1, maximum: 20 })),
      }),
      async execute(_id, params) {
        const creds = ensureCredentials();
        if (!creds) {
          return {
            content: [{
              type: "text",
              text: "Spotify credentials not configured. Set `spotifyClientId` and `spotifyClientSecret` in the moodtunes plugin config.",
            }],
          };
        }

        const { resolveMood } = await import("./src/moods.js");
        const profile1 = resolveMood(params.mood1);
        const profile2 = resolveMood(params.mood2);

        if (!profile1) return { content: [{ type: "text", text: `Unknown mood: "${params.mood1}"` }] };
        if (!profile2) return { content: [{ type: "text", text: `Unknown mood: "${params.mood2}"` }] };

        const blendedGenres = [...new Set([...profile1.genres.slice(0, 3), ...profile2.genres.slice(0, 2)])].slice(0, 5);
        const blended = {
          mood: `${profile1.mood}+${profile2.mood}`,
          genres: blendedGenres,
          energy: {
            min: (profile1.energy.min + profile2.energy.min) / 2,
            max: (profile1.energy.max + profile2.energy.max) / 2,
          },
          valence: {
            min: (profile1.valence.min + profile2.valence.min) / 2,
            max: (profile1.valence.max + profile2.valence.max) / 2,
          },
          description: `A blend of ${profile1.mood} and ${profile2.mood}`,
        };

        const { searchTracksByMood } = await import("./src/spotify.js");
        const count = params.count ?? defaultCount;

        try {
          const tracks = await searchTracksByMood(creds.clientId, creds.clientSecret, blended, count);

          if (tracks.length === 0) {
            return { content: [{ type: "text", text: "No tracks found for this mood blend. Try a different combo." }] };
          }

          const lines = [
            `## 🎵 ${profile1.mood} + ${profile2.mood} Mix`,
            "",
            `*Blending ${profile1.description.toLowerCase()} with ${profile2.description.toLowerCase()}*`,
            `Genres: ${blendedGenres.join(", ")}`,
            "",
            "| # | Track | Artist | Album | Link |",
            "| --- | --- | --- | --- | --- |",
          ];

          for (const [i, t] of tracks.entries()) {
            lines.push(`| ${i + 1} | ${t.name} | ${t.artist} | ${t.album} | [Play](${t.url}) |`);
          }

          return { content: [{ type: "text", text: lines.join("\n") }] };
        } catch (err) {
          return {
            content: [{ type: "text", text: `Spotify API error: ${err instanceof Error ? err.message : String(err)}` }],
          };
        }
      },
    });

    // ── Tool: mood_genre ────────────────────────────────────────────
    api.registerTool({
      name: "mood_genre",
      description:
        "Get recommendations by specific genre instead of mood. " +
        "Use when you know exactly what genre you want (e.g. 'jazz', 'metal', 'k-pop').",
      parameters: Type.Object({
        genres: Type.Array(Type.String(), { description: "One or more Spotify genre names (e.g. ['jazz', 'blues'])", minItems: 1, maxItems: 5 }),
        energy: Type.Optional(Type.Number({ description: "Target energy 0.0-1.0 (0=calm, 1=intense)", minimum: 0, maximum: 1 })),
        mood_valence: Type.Optional(Type.Number({ description: "Target mood 0.0-1.0 (0=dark, 1=bright)", minimum: 0, maximum: 1 })),
        count: Type.Optional(Type.Number({ description: `Number of tracks (default: ${defaultCount})`, minimum: 1, maximum: 20 })),
      }),
      async execute(_id, params) {
        const creds = ensureCredentials();
        if (!creds) {
          return {
            content: [{
              type: "text",
              text: "Spotify credentials not configured. Set `spotifyClientId` and `spotifyClientSecret` in the moodtunes plugin config.",
            }],
          };
        }

        const { getAccessToken, getRecommendations } = await import("./src/spotify.js");
        const count = params.count ?? defaultCount;

        try {
          const token = await getAccessToken(creds.clientId, creds.clientSecret);
          const tracks = await getRecommendations(token, {
            seedGenres: params.genres.slice(0, 5),
            targetEnergy: params.energy,
            targetValence: params.mood_valence,
            limit: count,
          });

          if (tracks.length === 0) {
            return { content: [{ type: "text", text: `No tracks found for genres: ${params.genres.join(", ")}. Check genre names are valid Spotify genres.` }] };
          }

          const lines = [
            `## 🎵 ${params.genres.join(" / ")} Picks`,
            "",
            "| # | Track | Artist | Album | Link |",
            "| --- | --- | --- | --- | --- |",
          ];

          for (const [i, t] of tracks.entries()) {
            lines.push(`| ${i + 1} | ${t.name} | ${t.artist} | ${t.album} | [Play](${t.url}) |`);
          }

          return { content: [{ type: "text", text: lines.join("\n") }] };
        } catch (err) {
          return {
            content: [{ type: "text", text: `Spotify API error: ${err instanceof Error ? err.message : String(err)}` }],
          };
        }
      },
    });

    // ── Tool: mood_detect ───────────────────────────────────────────
    api.registerTool({
      name: "mood_detect",
      description:
        "Describe how your day is going or what you're doing, and I'll figure out " +
        "the right mood and recommend music. No need to pick a specific mood — just talk naturally.",
      parameters: Type.Object({
        description: Type.String({ description: "Describe your mood, situation, or what you're doing (e.g. 'just got promoted', 'rainy day at home', 'running a marathon')" }),
        count: Type.Optional(Type.Number({ description: `Number of tracks (default: ${defaultCount})`, minimum: 1, maximum: 20 })),
      }),
      async execute(_id, params) {
        const creds = ensureCredentials();
        if (!creds) {
          return {
            content: [{
              type: "text",
              text: "Spotify credentials not configured. Set `spotifyClientId` and `spotifyClientSecret` in the moodtunes plugin config.",
            }],
          };
        }

        const { resolveMood, MOOD_PROFILES } = await import("./src/moods.js");

        let profile = resolveMood(params.description);

        if (!profile) {
          const desc = params.description.toLowerCase();
          const scoredMoods = MOOD_PROFILES.map((p) => {
            let score = 0;
            const keywords: Record<string, string[]> = {
              happy: ["great", "amazing", "awesome", "good", "wonderful", "promoted", "celebration", "won", "success", "sunshine"],
              sad: ["terrible", "awful", "lost", "miss", "crying", "breakup", "alone", "grief", "bad day"],
              energetic: ["running", "marathon", "gym", "adrenaline", "pumped", "sprint", "power"],
              chill: ["rainy", "cozy", "coffee", "reading", "lazy", "sunday", "afternoon", "bath"],
              angry: ["furious", "hate", "unfair", "betrayed", "fight", "argument", "rage"],
              romantic: ["date", "candlelight", "love", "partner", "dinner", "together", "heart"],
              focused: ["studying", "deadline", "work", "coding", "writing", "exam", "project", "deep work"],
              party: ["friends", "birthday", "friday", "night out", "drinks", "dancing", "bar"],
              nostalgic: ["remember", "old times", "childhood", "used to", "throwback", "miss the days"],
              anxious: ["stressed", "worried", "interview", "presentation", "nervous", "overwhelmed", "panic"],
              confident: ["promoted", "nailed it", "killed it", "on top", "unstoppable", "winning"],
              melancholy: ["rain", "autumn", "grey", "bittersweet", "thinking", "reflecting"],
              workout: ["gym", "lifting", "cardio", "running", "training", "pushing", "sweat"],
              sleepy: ["bedtime", "exhausted", "tired", "sleep", "late night", "winding down"],
            };

            for (const word of keywords[p.mood] ?? []) {
              if (desc.includes(word)) score++;
            }
            return { profile: p, score };
          });

          scoredMoods.sort((a, b) => b.score - a.score);
          if (scoredMoods[0]!.score > 0) {
            profile = scoredMoods[0]!.profile;
          } else {
            profile = MOOD_PROFILES.find((p) => p.mood === "chill")!;
          }
        }

        const { searchTracksByMood } = await import("./src/spotify.js");
        const count = params.count ?? defaultCount;

        try {
          const tracks = await searchTracksByMood(creds.clientId, creds.clientSecret, profile, count);

          const lines = [
            `## 🎵 Detected mood: **${profile.mood}**`,
            "",
            `*"${params.description}"* → ${profile.description}`,
            "",
            "| # | Track | Artist | Album | Link |",
            "| --- | --- | --- | --- | --- |",
          ];

          for (const [i, t] of tracks.entries()) {
            lines.push(`| ${i + 1} | ${t.name} | ${t.artist} | ${t.album} | [Play](${t.url}) |`);
          }

          return { content: [{ type: "text", text: lines.join("\n") }] };
        } catch (err) {
          return {
            content: [{ type: "text", text: `Spotify API error: ${err instanceof Error ? err.message : String(err)}` }],
          };
        }
      },
    });
  },
});

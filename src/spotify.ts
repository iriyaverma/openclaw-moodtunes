import type {
  SpotifyTokenResponse,
  SpotifyTrack,
  SpotifyRecommendationParams,
  MoodProfile,
} from "./types.js";

let cachedToken: { token: string; expiresAt: number } | null = null;

export async function getAccessToken(clientId: string, clientSecret: string): Promise<string> {
  if (cachedToken && Date.now() < cachedToken.expiresAt - 60_000) {
    return cachedToken.token;
  }

  const resp = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: `Basic ${btoa(`${clientId}:${clientSecret}`)}`,
    },
    body: "grant_type=client_credentials",
  });

  if (!resp.ok) {
    throw new Error(`Spotify auth failed: ${resp.status} ${resp.statusText}`);
  }

  const data = (await resp.json()) as SpotifyTokenResponse;
  cachedToken = {
    token: data.access_token,
    expiresAt: Date.now() + data.expires_in * 1000,
  };

  return cachedToken.token;
}

export function buildRecommendationParams(profile: MoodProfile, limit: number): SpotifyRecommendationParams {
  const midEnergy = (profile.energy.min + profile.energy.max) / 2;
  const midValence = (profile.valence.min + profile.valence.max) / 2;

  const params: SpotifyRecommendationParams = {
    seedGenres: profile.genres.slice(0, 5),
    targetEnergy: midEnergy,
    minEnergy: profile.energy.min,
    maxEnergy: profile.energy.max,
    targetValence: midValence,
    minValence: profile.valence.min,
    maxValence: profile.valence.max,
    limit,
  };

  if (profile.danceability) {
    params.targetDanceability = (profile.danceability.min + profile.danceability.max) / 2;
  }
  if (profile.tempo) {
    params.targetTempo = (profile.tempo.min + profile.tempo.max) / 2;
  }
  if (profile.acousticness) {
    params.targetAcousticness = (profile.acousticness.min + profile.acousticness.max) / 2;
  }

  return params;
}

export async function getRecommendations(
  token: string,
  params: SpotifyRecommendationParams,
): Promise<SpotifyTrack[]> {
  const url = new URL("https://api.spotify.com/v1/recommendations");
  url.searchParams.set("seed_genres", params.seedGenres.join(","));
  url.searchParams.set("limit", String(params.limit));

  if (params.targetEnergy !== undefined) url.searchParams.set("target_energy", String(params.targetEnergy));
  if (params.minEnergy !== undefined) url.searchParams.set("min_energy", String(params.minEnergy));
  if (params.maxEnergy !== undefined) url.searchParams.set("max_energy", String(params.maxEnergy));
  if (params.targetValence !== undefined) url.searchParams.set("target_valence", String(params.targetValence));
  if (params.minValence !== undefined) url.searchParams.set("min_valence", String(params.minValence));
  if (params.maxValence !== undefined) url.searchParams.set("max_valence", String(params.maxValence));
  if (params.targetDanceability !== undefined) url.searchParams.set("target_danceability", String(params.targetDanceability));
  if (params.targetTempo !== undefined) url.searchParams.set("target_tempo", String(params.targetTempo));
  if (params.targetAcousticness !== undefined) url.searchParams.set("target_acousticness", String(params.targetAcousticness));

  const resp = await fetch(url.toString(), {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!resp.ok) {
    throw new Error(`Spotify recommendations failed: ${resp.status} ${resp.statusText}`);
  }

  const data = await resp.json() as any;

  return (data.tracks ?? []).map((t: any) => ({
    name: t.name,
    artist: t.artists?.map((a: any) => a.name).join(", ") ?? "Unknown",
    album: t.album?.name ?? "Unknown",
    url: t.external_urls?.spotify ?? "",
    previewUrl: t.preview_url ?? undefined,
    durationMs: t.duration_ms ?? 0,
    popularity: t.popularity ?? 0,
  }));
}

export async function searchTracksByMood(
  clientId: string,
  clientSecret: string,
  profile: MoodProfile,
  limit: number,
): Promise<SpotifyTrack[]> {
  const token = await getAccessToken(clientId, clientSecret);
  const params = buildRecommendationParams(profile, limit);
  return getRecommendations(token, params);
}

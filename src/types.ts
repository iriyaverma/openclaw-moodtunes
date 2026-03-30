export interface MoodProfile {
  mood: string;
  genres: string[];
  energy: { min: number; max: number };
  valence: { min: number; max: number };
  danceability?: { min: number; max: number };
  tempo?: { min: number; max: number };
  acousticness?: { min: number; max: number };
  description: string;
}

export interface SpotifyTrack {
  name: string;
  artist: string;
  album: string;
  url: string;
  previewUrl?: string;
  durationMs: number;
  popularity: number;
}

export interface SpotifyTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}

export interface SpotifyRecommendationParams {
  seedGenres: string[];
  targetEnergy?: number;
  minEnergy?: number;
  maxEnergy?: number;
  targetValence?: number;
  minValence?: number;
  maxValence?: number;
  targetDanceability?: number;
  targetTempo?: number;
  targetAcousticness?: number;
  limit: number;
}

export interface MoodResult {
  mood: string;
  profile: MoodProfile;
  tracks: SpotifyTrack[];
  timestamp: string;
}

export interface PluginConfig {
  spotifyClientId?: string;
  spotifyClientSecret?: string;
  defaultTrackCount?: number;
}

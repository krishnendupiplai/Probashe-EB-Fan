export interface ChatMessage {
  role: 'user' | 'model';
  parts: { text: string }[];
}

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
}

export interface FixtureAnalysis {
  opponent: string;
  competition: string;
  date: string;
  time: string;
  venue: string;
  analysis: string;
  keyPlayers: string[];
  prediction: string;
  eastBengalLogoUrl?: string;
  opponentLogoUrl?: string;
}
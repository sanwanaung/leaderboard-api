export interface Game {
  id: string;
  name: string;
  description: string | null;
  is_active: boolean;
  created_at: Date;
}

export interface Score {
  id: string;
  user_id: string;
  game_id: string;
  score: number;
  created_at: Date;
}

export interface UserGameScore {
  id: string;
  user_id: string;
  game_id: string;
  total_score: string;
  best_score: number;
  latest_score: number;
  latest_score_at: Date | null;
  created_at: Date;
}

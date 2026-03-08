export interface AvisChoice {
  id: number;
  label: string;
  emoji: string;
  color: string;
  count: number;
  percent: number;
  deadline?: string;
}

export interface AvisChoicesResult {
  choices: AvisChoice[];
  question: string;
  totalVotes: number;
  isExpired: boolean;
  timeRemaining: string;
  userVote?: {
    id: number;
    choiceId: number;
    choiceLabel: string;
  };
  distribution: AvisChoice[];
}

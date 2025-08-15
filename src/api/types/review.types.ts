export interface ReviewWordData {
  word: string;
  due: number;
  last: number;
  reviewChoices: ReviewChoices;
}

export interface ReviewChoices {
  [key: string]: ReviewChoiceData;
  '轻松': ReviewChoiceData;
  '还行': ReviewChoiceData;
  '困难': ReviewChoiceData;
  '忘记': ReviewChoiceData;
}

export interface ReviewChoiceData {
  rating: Rating;
  due: number;
}

export type Rating = 1 | 2 | 3 | 4;

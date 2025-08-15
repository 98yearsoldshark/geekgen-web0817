import {PositionItem} from "../../api/types/word-data.types.ts";
import {Position} from "./hooks/use-article-state.ts";

export interface ArticleLocationState {
  type: 'essay' | 'task' | 'keep';
  articleId: string|number;
  quotePositions?: Array<PositionItem>;
}

export interface HighlightPosition {
  position: Position;
  type: "level" | "quote" | "user";
}
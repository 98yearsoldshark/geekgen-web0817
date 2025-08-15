import {PositionItem} from "./word-data.types.ts";
import {Position} from "../../pages/article/hooks/use-article-state.ts";

export type WordLevel = "小学" | "中考" | "高考" | "四级" | "六级" | "考研";

export type EssayLevel = "小学" | "初中" | "高考" | "四级" | "六级" | "考研" | "专四" | "专八";

export interface TextUnit {
  word: string;
  level: WordLevel;
  lemma: string;
}

export interface ArticleInfo {
  articleId: string; // 有前缀ID
  banner?: string;
  title: string;
  subtitle?: string;
  tags: Array<string>;
  text: Array<Array<Array<TextUnit>>>;
  highlightPositions?: Array<Position>;
}

export interface ArticleFace {
  articleId: string; // 无前缀ID
  banner?: string;
  title: string;
  subtitle?: string;
  tags: Array<string>;
}

export interface WordArticleFace {
  articleId: string;
  topic: string;
  title: string;
  subtitle: string;
  banner: string;
  difficultyScore: number;
  wordCount: number;
  positions?: Array<PositionItem>;
  time?: number;
}

export interface KeepArticleDTO {
  articleId: string; // 有前缀ID
  banner: string|null;
  title: string;
  subtitle: string|null;
  tags: Array<string>;
  text: Array<Array<Array<TextUnit>>>;
  highlightPositions: Array<Position>; // 用户高亮
}


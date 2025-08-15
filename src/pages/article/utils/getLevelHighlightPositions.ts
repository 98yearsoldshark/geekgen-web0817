import { TextUnit, WordLevel } from "../../../api/types/article.types.ts";
import { HighlightPosition } from "../types.ts";

export default function getLevelHighlightPositions(
  level: WordLevel,
  text: Array<Array<Array<TextUnit>>>
): Array<HighlightPosition> {
  const highlightWordPositions: Record<string, Array<HighlightPosition>> = {};
  text.forEach((paragraph, paragraphIndex) => {
    paragraph.forEach((sentence, sentenceIndex) => {
      sentence.forEach((word, wordIndex) => {
        if (word.level === level) {
          if (!highlightWordPositions[word.word]) {
            highlightWordPositions[word.word] = [];
          }
          highlightWordPositions[word.word].push({
            position: [paragraphIndex, sentenceIndex, wordIndex],
            type: "level",
          } as HighlightPosition);
        }
      });
    });
  });

  const highlightPositions: Array<HighlightPosition> = [];

  Object.values(highlightWordPositions).forEach((wordPositions) => {
    if (wordPositions.length > 0) {
      const randomIndex = Math.floor(Math.random() * wordPositions.length);
      highlightPositions.push(wordPositions[randomIndex]);
    }
  });

  // 计算文本中总单词数
  let totalWords = 0;
  text.forEach((paragraph) => {
    paragraph.forEach((sentence) => {
      totalWords += sentence.length;
    });
  });

  // 计算最大允许的高亮单词数（5%）
  const maxHighlightCount = Math.floor(totalWords * 0.05);

  // 如果当前高亮数量超过限制，则随机删除多余的
  if (highlightPositions.length > maxHighlightCount) {
    const toRemove = highlightPositions.length - maxHighlightCount;
    for (let i = 0; i < toRemove; i++) {
      const randomIndex = Math.floor(Math.random() * highlightPositions.length);
      highlightPositions.splice(randomIndex, 1);
    }
  }

  return highlightPositions;
}

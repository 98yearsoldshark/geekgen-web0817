import { TextUnit } from "../../../api/types/article.types";
import getParagraphString from "./get-paragraph-string";
import getSentenceString from "./get-sentence-string";

// 当前发音状态
interface SpeechState {
  isPlaying: boolean;
  currentParagraphIndex: number;
  currentSentenceIndex: number;
  currentWordIndex: number;
  utterance: SpeechSynthesisUtterance | null;
  rate: number;
}

// 创建全局状态对象
const speechState: SpeechState = {
  isPlaying: false,
  currentParagraphIndex: -1,
  currentSentenceIndex: -1,
  currentWordIndex: -1,
  utterance: null,
  rate: 0.8, // 默认语速
};

/**
 * 设置语速
 * @param rate 语速值 (0.1-2.0)
 */
export function setSpeechRate(rate: number) {
  const clampedRate = Math.max(0.1, Math.min(rate, 2.0));
  speechState.rate = clampedRate;

  // 如果当前正在播放，则更新语速
  if (speechState.utterance && speechState.isPlaying) {
    speechState.utterance.rate = clampedRate;
  }
}

/**
 * 停止当前播放
 */
export function stopSpeech() {
  if (speechState.isPlaying) {
    window.speechSynthesis.cancel();
    speechState.isPlaying = false;
    speechState.currentParagraphIndex = -1;
    speechState.currentSentenceIndex = -1;
    speechState.currentWordIndex = -1;
    speechState.utterance = null;
  }
}

/**
 * 单词朗读
 * @param word 单词
 * @param onStart 开始回调
 * @param onEnd 结束回调
 */
export function speakWord(
  word: string,
  onStart?: () => void,
  onEnd?: () => void
) {
  stopSpeech();

  const utterance = new SpeechSynthesisUtterance(word);
  utterance.lang = "en-US";
  utterance.rate = speechState.rate;

  // 设置回调
  if (onStart) utterance.onstart = onStart;
  if (onEnd) utterance.onend = onEnd;

  // 播放
  window.speechSynthesis.speak(utterance);
}

/**
 * 句子朗读
 * @param sentence 句子
 * @param onStart 开始回调
 * @param onEnd 结束回调
 */
export function speakSentence(
  sentence: Array<TextUnit>,
  onStart?: () => void,
  onEnd?: () => void
) {
  const text = getSentenceString(sentence);

  stopSpeech();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  utterance.rate = speechState.rate;

  // 设置回调
  if (onStart) utterance.onstart = onStart;
  if (onEnd) utterance.onend = onEnd;

  // 播放
  window.speechSynthesis.speak(utterance);
}

/**
 * 段落朗读
 * @param paragraph 段落
 * @param onStart 开始回调
 * @param onEnd 结束回调
 */
export function speakParagraph(
  paragraph: Array<Array<TextUnit>>,
  onStart?: () => void,
  onEnd?: () => void
) {
  const text = getParagraphString(paragraph);

  stopSpeech();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  utterance.rate = speechState.rate;

  // 设置回调
  if (onStart) utterance.onstart = onStart;
  if (onEnd) utterance.onend = onEnd;

  // 播放
  window.speechSynthesis.speak(utterance);
}

/**
 * 朗读全文，实现单词高亮
 * @param text 全文文本
 * @param onWordChange 单词切换回调
 * @param onComplete 完成回调
 */
export function speakArticle(
  text: Array<Array<Array<TextUnit>>>,
  onWordChange?: (pIndex: number, sIndex: number, wIndex: number) => void,
  onComplete?: () => void
) {
  stopSpeech();

  // 所有句子拼接
  const allText = text
    .map((paragraph) => getParagraphString(paragraph))
    .join(" ");

  const utterance = new SpeechSynthesisUtterance(allText);
  utterance.lang = "en-US";
  utterance.rate = speechState.rate;

  speechState.utterance = utterance;
  speechState.isPlaying = true;

  // 创建单词边界，标记每个单词的开始和结束位置
  // 这个部分是为了在朗读时能够识别当前读到哪个单词
  const wordBoundaries: Array<{
    pIndex: number;
    sIndex: number;
    wIndex: number;
    start: number;
    end: number;
  }> = [];

  // 计算所有单词的边界
  let currentPosition = 0;
  for (let pIndex = 0; pIndex < text.length; pIndex++) {
    const paragraph = text[pIndex];
    for (let sIndex = 0; sIndex < paragraph.length; sIndex++) {
      const sentence = paragraph[sIndex];
      for (let wIndex = 0; wIndex < sentence.length; wIndex++) {
        const word = sentence[wIndex].word;
        // 跳过标点符号
        if (word.match(/^[^\w']+$/)) continue;

        const start = currentPosition;
        const end = start + word.length;

        wordBoundaries.push({
          pIndex,
          sIndex,
          wIndex,
          start,
          end,
        });

        currentPosition += word.length + 1; // +1 为空格
      }
    }
  }

  // 监听语音边界事件，用于跟踪当前朗读的位置
  utterance.onboundary = (event) => {
    if (event.name === "word") {
      const charIndex = event.charIndex;

      // 查找当前朗读的单词
      for (const boundary of wordBoundaries) {
        if (charIndex >= boundary.start && charIndex <= boundary.end) {
          // 找到当前单词，更新状态并触发回调
          speechState.currentParagraphIndex = boundary.pIndex;
          speechState.currentSentenceIndex = boundary.sIndex;
          speechState.currentWordIndex = boundary.wIndex;

          if (onWordChange) {
            onWordChange(boundary.pIndex, boundary.sIndex, boundary.wIndex);
          }
          break;
        }
      }
    }
  };

  // 监听结束事件
  utterance.onend = () => {
    speechState.isPlaying = false;
    speechState.currentParagraphIndex = -1;
    speechState.currentSentenceIndex = -1;
    speechState.currentWordIndex = -1;
    speechState.utterance = null;

    if (onComplete) onComplete();
  };

  // 开始朗读
  window.speechSynthesis.speak(utterance);
}

/**
 * 获取当前朗读状态
 */
export function getSpeechState(): SpeechState {
  return { ...speechState };
}

/**
 * 暂停朗读
 */
export function pauseSpeech() {
  if (speechState.isPlaying) {
    window.speechSynthesis.pause();
  }
}

/**
 * 恢复朗读
 */
export function resumeSpeech() {
  if (speechState.isPlaying) {
    window.speechSynthesis.resume();
  }
}

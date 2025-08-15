import {isPunct} from "./text-process.util.ts";
import {TextUnit} from "../../../api/types/article.types.ts";

export default function getSentenceString(sentence: Array<TextUnit>) {
  return sentence.reduce((curText, curUnit, index) => {
    if (index === 0) {
      return curUnit.word;
    }
    if (isPunct(curUnit.word) || curUnit.word.includes("'")) {
      return curText + curUnit.word;
    } else {
      return curText + ' ' + curUnit.word;
    }
  }, '');
}
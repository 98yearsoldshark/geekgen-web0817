import getSentenceString from "./get-sentence-string.ts";
import {TextUnit} from "../../../api/types/article.types.ts";

export default function getParagraphString (sentences: Array<Array<TextUnit>>) {
  return sentences.map(sentence => getSentenceString(sentence)).join(' ');
}
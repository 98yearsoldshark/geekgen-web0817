import alova from "../index.ts";
import {Rating, ReviewWordData} from "../types/review.types.ts";

export const checkCollected =
  (word: string) => alova.Get<null>("/word/review/check", {params: {word}})

export const collectWord =
  (word: string) => alova.Post<null>('/word/review/collect', { word })

export const getReviewWords =
  () => alova.Get<Array<ReviewWordData>>('/word/review', { meta: { gzip: true } })

export const reviewWord =
  (word: string, rating: Rating) => alova.Post<null>('/word/review', {word, rating})
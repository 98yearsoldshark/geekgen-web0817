import alova from "../index.ts";
import {
  ArticleInfo,
  ArticleFace,
  EssayLevel,
  KeepArticleDTO,
} from "../types/article.types.ts";

export const getEssay =
  (id: string) =>
    alova.Get<ArticleInfo>(`/article/essays/${id}`, {
      meta: { cache: true, gzip: true }
    });

export const getEssayPublish =
  () => alova.Get<Array<ArticleFace>>('/article/essays/publish', {
      meta: { gzip: true, cache: true }
    })

export const getEssaySearch =
  (level: EssayLevel, topic: string) => alova.Get<Array<ArticleFace>>('/article/essays/search', {
    params: { level: level, topic: topic },
    meta: { gzip: true, cache: true }
  })

export const keepArticle =
  (article: KeepArticleDTO) => alova.Post<null>('/article/keeps', article)

export const getKeepArticle =
  (id: string) => alova.Get<ArticleInfo>(`/article/keeps/${id}`, {
    meta: { gzip: true, cache: false }
  })

export const checkArticleKeep =
  (articleId: string) => alova.Get<null>('/article/keeps/check', { params: { articleId: articleId } })

export const getKeepArticleList =
  () => alova.Get<Array<ArticleFace>>('/article/keeps', { meta: { gzip: true } })



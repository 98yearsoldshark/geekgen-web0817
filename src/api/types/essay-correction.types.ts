export interface TextCorrectionRequest {
  content: string;
  title?: string;
}

export interface ImageCorrectionRequest {
  content: string; // Base64编码的图片数据
  title?: string;
  type?: string;
}

export interface CorrectionTaskResponse {
  taskId: number;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  message: string;
}

export interface CorrectionData {
  score?: number;
  correctedContent?: string;
  corrections: Array<{
    type: string;
    original: string;
    suggestion: string;
    explanation?: string;
  }>;
  suggestions?: string;
}

export interface CorrectionResultResponse {
  taskId: number;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  originalContent: string;
  correctionData?: CorrectionData;
  errorMessage?: string;
  createdTime: string;
  completedTime?: string;
}

export interface CorrectionHistoryResponse {
  items: CorrectionResultResponse[];
  total: number;
  page: number;
  size: number;
}

// 有道API响应类型
export interface YoudaoCorrection {
  type: string;
  original: string;
  suggestion: string;
  explanation?: string;
}

export interface YoudaoMajorScore {
  wordScore: number;
  grammarScore: number;
  structureScore: number;
  topicScore: number;
  wordAdvice?: string;
  grammarAdvice?: string;
  structureAdvice?: string;
}

export interface YoudaoCorrectionResponse {
  errorCode: string;
  errorMessage?: string;
  result?: {
    rawEssay: string;
    totalScore: number;
    fullScore: number;
    totalEvaluation: string;
    wordNum: number;
    sentNum: number;
    essayAdvice: string;
    majorScore: YoudaoMajorScore;
    essayFeedback?: {
      sentsFeedback?: Array<{
        rawSent: string;
        correctedSent: string;
        errorPosInfos?: Array<{
          errorTypeTitle: string;
          reason: string;
          orgChunk: string;
          correctChunk: string;
          knowledgeExp?: string;
          exampleCases?: Array<{
            error: string;
            right: string;
            rightTranslate?: string;
          }>;
        }>;
      }>;
    };
  };
}
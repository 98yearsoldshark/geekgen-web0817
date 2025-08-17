import React, { useEffect, useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  Divider,
  Alert,
  Skeleton,
  Paper,
  LinearProgress,
  Grid,
  IconButton,
  Button
} from '@mui/material';
import {
  CheckCircle as CheckIcon,
  Error as ErrorIcon,
  School as ScoreIcon,
  Refresh as RefreshIcon,
  Close as CloseIcon,
  Warning as WarningIcon
} from '@mui/icons-material';
// import { useRequest } from 'alova/client';
import { essayCorrectionApi } from '../../../api/methods/essay-correction.methods';
import { useTaskResultSSE } from '../hooks/useSSE';
import type { CorrectionResultResponse, YoudaoCorrectionResponse } from '../../../api/types/essay-correction.types';

interface CorrectionResultProps {
  taskId: number;
  onMessage: (message: string, severity?: 'success' | 'error' | 'warning' | 'info') => void;
  onClose: () => void;
}

export const CorrectionResult: React.FC<CorrectionResultProps> = ({ 
  taskId, 
  onMessage,
  onClose 
}) => {
  const [result, setResult] = useState<CorrectionResultResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<any>(null);

  const fetchResult = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await essayCorrectionApi.getCorrectionResult(taskId);
      
      // 🔧 修复：直接在组件层处理原始后端数据
      let processedResult = data;
      
      // 如果API的transformData没有执行，我们在这里手动处理
      if (data.result && data.result.corrections && typeof data.result.corrections === 'string' && !data.correctionData) {
        try {
          const parsedCorrections = JSON.parse(data.result.corrections);
          
          // 构造处理后的结果对象
          processedResult = {
            taskId: data.taskId || taskId,
            status: data.status === 2 ? 'completed' : data.status === 1 ? 'processing' : data.status === 3 ? 'failed' : 'pending',
            originalContent: data.result.originalContent || '图片批改任务',
            correctionData: parsedCorrections, // 解析后的有道API数据
            errorMessage: data.result.errorMessage,
            createdTime: data.createdAt,
            completedTime: data.updatedAt
          };
          
          
        } catch (parseError) {
          console.error('解析图片批改结果失败:', parseError);
          
          // 保持原始数据，但添加错误信息
          processedResult = {
            ...data,
            correctionData: null,
            errorMessage: '批改结果解析失败'
          };
        }
      }
      // 处理文本批改的情况：检查是否有resultJson字段
      else if (data.result && data.result.resultJson && typeof data.result.resultJson === 'string' && !data.correctionData) {
        try {
          const parsedResultJson = JSON.parse(data.result.resultJson);
          
          // 构造处理后的结果对象
          processedResult = {
            taskId: data.taskId || taskId,
            status: data.status === 2 ? 'completed' : data.status === 1 ? 'processing' : data.status === 3 ? 'failed' : 'pending',
            originalContent: data.result.originalContent || '文本批改任务',
            correctionData: parsedResultJson, // 解析后的有道API数据
            errorMessage: data.result.errorMessage,
            createdTime: data.createdAt,
            completedTime: data.updatedAt
          };
          
          
        } catch (parseError) {
          console.error('解析文本批改结果失败:', parseError);
          
          // 保持原始数据，但添加错误信息
          processedResult = {
            ...data,
            correctionData: null,
            errorMessage: '批改结果解析失败'
          };
        }
      }
      // 如果已经有correctionData，说明API层的transformData执行了
      else if (data.correctionData) {
        processedResult = data;
      }
      // 其他情况
      else {
        processedResult = data;
      }
      
      setResult(processedResult);
    } catch (err: any) {
      console.error('获取批改结果失败:', err);
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  // 轮询获取结果
  useEffect(() => {
    fetchResult();
    
    // 只有在任务未完成时才进行轮询
    let interval: NodeJS.Timeout | null = null;
    
    if (!result || (result.status !== 'completed' && result.status !== 'failed')) {
      interval = setInterval(() => {
        fetchResult();
      }, 5000); // 每5秒轮询一次
    }
    
    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [taskId, result?.status]); // 依赖taskId和result.status

  // // 使用SSE监听任务结果
  // const { isConnected: sseConnected, error: sseError } = useTaskResultSSE(
  //   taskId,
  //   (resultData) => {
  //     // 收到SSE通知后立即重新获取数据
  //     window.location.reload(); // 临时解决方案，后续可以优化
  //     onMessage('收到批改结果通知', 'success');
  //   }
  // );

  // // 显示SSE连接状态
  // useEffect(() => {
  //   if (sseConnected) {
  //     onMessage('实时通知已连接', 'info');
  //   } else if (sseError) {
  //     onMessage('实时通知连接失败，将使用轮询方式', 'warning');
  //   }
  // }, [sseConnected, sseError, onMessage]);

  const renderStatus = () => {
    if (!result) return null;

    switch (result.status) {
      case 'completed':
        return (
          <Chip 
            icon={<CheckIcon />} 
            label="批改完成" 
            color="success" 
            variant="outlined"
          />
        );
      case 'processing':
        return (
          <Chip 
            icon={<WarningIcon />}
            label="批改中..." 
            color="warning" 
            variant="outlined"
          />
        );
      case 'failed':
        return (
          <Chip 
            icon={<ErrorIcon />} 
            label="批改失败" 
            color="error" 
            variant="outlined"
          />
        );
      default:
        return (
          <Chip 
            label="等待处理" 
            color="default" 
            variant="outlined"
          />
        );
    }
  };

  const renderScoreProgress = (score: number, label: string, advice?: string) => (
    <Box sx={{ mb: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
        <Typography variant="body1">{label}</Typography>
        <Typography variant="h6" color="primary">{score}分</Typography>
      </Box>
      <LinearProgress 
        variant="determinate" 
        value={score} 
        color={score >= 80 ? 'success' : score >= 60 ? 'primary' : 'error'}
        sx={{ height: 8, borderRadius: 4 }}
      />
      {advice && (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          {advice}
        </Typography>
      )}
    </Box>
  );

  if (loading) {
    return (
      <Card>
        <CardContent>
          <Skeleton variant="text" height={40} />
          <Skeleton variant="rectangular" height={200} sx={{ my: 2 }} />
          <Skeleton variant="text" height={30} />
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Alert 
        severity="error" 
        action={
          <IconButton color="inherit" size="small" onClick={fetchResult}>
            <RefreshIcon />
          </IconButton>
        }
      >
        获取批改结果失败，请重试
      </Alert>
    );
  }

  if (!result) {
    return null;
  }

  // 处理统一的有道API响应数据结构
  let youdaoResult = null;
  if (result.correctionData) {
    // 统一处理：不管是文本还是图片批改，都使用相同的有道API响应结构
    if (result.correctionData.result) {
      youdaoResult = result.correctionData;
    } else {
      youdaoResult = result.correctionData;
    }
  }

  return (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">批改结果</Typography>
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
            {renderStatus()}
            <IconButton size="small" onClick={onClose}>
              <CloseIcon />
            </IconButton>
          </Box>
        </Box>

        {result.status === 'completed' && youdaoResult?.result && (
          <>
            {/* 分数显示 */}
            <Grid container spacing={3} sx={{ mb: 3 }}>
              <Grid item xs={12} md={4}>
                <Paper sx={{ p: 3, textAlign: 'center', bgcolor: 'primary.light' }}>
                  <ScoreIcon sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
                  <Typography variant="h4" color="primary.main">
                    {youdaoResult.result.totalScore}
                  </Typography>
                  <Typography variant="body1" color="primary.main">
                    总分 / {youdaoResult.result.fullScore}
                  </Typography>
                  <Typography variant="body2" sx={{ mt: 1 }}>
                    {youdaoResult.result.totalEvaluation}
                  </Typography>
                </Paper>
              </Grid>
              <Grid item xs={12} md={8}>
                <Paper sx={{ p: 2 }}>
                  <Typography variant="subtitle1" gutterBottom>各项得分</Typography>
                  {youdaoResult.result.majorScore && (
                    <>
                      {renderScoreProgress(
                        youdaoResult.result.majorScore.wordScore, 
                        '词汇得分', 
                        youdaoResult.result.majorScore.wordAdvice
                      )}
                      {renderScoreProgress(
                        youdaoResult.result.majorScore.grammarScore, 
                        '语法得分', 
                        youdaoResult.result.majorScore.grammarAdvice
                      )}
                      {renderScoreProgress(
                        youdaoResult.result.majorScore.structureScore, 
                        '结构得分', 
                        youdaoResult.result.majorScore.structureAdvice
                      )}
                      {renderScoreProgress(
                        youdaoResult.result.majorScore.topicScore, 
                        '主题得分'
                      )}
                    </>
                  )}
                </Paper>
              </Grid>
            </Grid>

            <Divider sx={{ my: 3 }} />

            {/* 原文显示 */}
            <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 'bold' }}>
              原文内容:
            </Typography>
            <Paper sx={{ p: 2, mb: 3, bgcolor: 'grey.50' }}>
              <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.8 }}>
                {youdaoResult.result.rawEssay}
              </Typography>
            </Paper>

            {/* 基本统计 */}
            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid item xs={6} sm={3}>
                <Paper sx={{ p: 2, textAlign: 'center' }}>
                  <Typography variant="h6" color="primary">
                    {youdaoResult.result.wordNum}
                  </Typography>
                  <Typography variant="body2">总词数</Typography>
                </Paper>
              </Grid>
              <Grid item xs={6} sm={3}>
                <Paper sx={{ p: 2, textAlign: 'center' }}>
                  <Typography variant="h6" color="secondary">
                    {youdaoResult.result.sentNum}
                  </Typography>
                  <Typography variant="body2">句子数</Typography>
                </Paper>
              </Grid>
              {youdaoResult.result.paraNum && (
                <Grid item xs={6} sm={3}>
                  <Paper sx={{ p: 2, textAlign: 'center' }}>
                    <Typography variant="h6" color="info.main">
                      {youdaoResult.result.paraNum}
                    </Typography>
                    <Typography variant="body2">段落数</Typography>
                  </Paper>
                </Grid>
              )}
              {youdaoResult.result.conjWordNum && (
                <Grid item xs={6} sm={3}>
                  <Paper sx={{ p: 2, textAlign: 'center' }}>
                    <Typography variant="h6" color="warning.main">
                      {youdaoResult.result.conjWordNum}
                    </Typography>
                    <Typography variant="body2">连接词数</Typography>
                  </Paper>
                </Grid>
              )}
            </Grid>

            {/* 详细评分分析 - 新增！ */}
            {youdaoResult.result.allFeatureScore && (
              <>
                <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 'bold', mt: 3 }}>
                  📊 详细评分分析:
                </Typography>
                <Grid container spacing={2} sx={{ mb: 3 }}>
                  {Object.entries(youdaoResult.result.allFeatureScore).map(([key, value]: [string, any]) => {
                    if (value === -1 || value === 0) return null; // 跳过无效值
                    
                    const scoreLabels: { [key: string]: string } = {
                      grammar: '语法分析',
                      spelling: '拼写检查', 
                      wordDiversity: '词汇多样性',
                      sentComplex: '句法复杂度',
                      structure: '结构分析',
                      conjunction: '连接词使用',
                      wordNum: '词数评分',
                      topic: '主题相关性',
                      advanceVocab: '高级词汇',
                      lexicalSubs: '词汇替换',
                      neuralScore: '智能评分'
                    };
                    
                    const getScoreColor = (score: number) => {
                      if (score >= 8) return 'success.main';
                      if (score >= 6) return 'warning.main';
                      return 'error.main';
                    };
                    
                    const normalizedScore = typeof value === 'number' ? value : 0;
                    
                    return (
                      <Grid item xs={6} sm={4} md={3} key={key}>
                        <Paper sx={{ 
                          p: 2, 
                          textAlign: 'center',
                          border: 1,
                          borderColor: getScoreColor(normalizedScore),
                          bgcolor: `${getScoreColor(normalizedScore)}10` // 10% opacity
                        }}>
                          <Typography variant="h6" sx={{ 
                            color: getScoreColor(normalizedScore),
                            fontWeight: 'bold'
                          }}>
                            {typeof value === 'number' ? value.toFixed(1) : value}
                          </Typography>
                          <Typography variant="caption" sx={{ 
                            fontSize: '0.8rem',
                            fontWeight: 'medium'
                          }}>
                            {scoreLabels[key] || key}
                          </Typography>
                        </Paper>
                      </Grid>
                    );
                  })}
                </Grid>
              </>
            )}

            <Divider sx={{ my: 3 }} />

            {/* 整体评价 */}
            <Alert severity="info" sx={{ mb: 3 }}>
              <Typography variant="body1">
                <strong>整体评价:</strong> {youdaoResult.result.essayAdvice}
              </Typography>
            </Alert>

            {/* 错误详情 */}
            {youdaoResult.result.essayFeedback?.sentsFeedback && 
             youdaoResult.result.essayFeedback.sentsFeedback.length > 0 && (
              <>
                <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 'bold' }}>
                  详细批改:
                </Typography>
                {youdaoResult.result.essayFeedback.sentsFeedback.map((sentence: any, index: number) => (
                  <Card key={index} variant="outlined" sx={{ mb: 2 }}>
                    <CardContent>
                      <Typography variant="subtitle2" gutterBottom>
                        第 {index + 1} 句分析
                        {sentence.errorPosInfos?.length === 0 && (
                          <Chip 
                            size="small" 
                            icon={<CheckIcon />} 
                            label="无错误" 
                            color="success" 
                            sx={{ ml: 1 }}
                          />
                        )}
                      </Typography>

                      {/* 原句和修正句对比 */}
                      <Grid container spacing={2} sx={{ mb: 2 }}>
                        <Grid item xs={12} md={6}>
                          <Typography variant="body2" color="text.secondary">原句：</Typography>
                          <Paper sx={{ 
                            p: 1, 
                            bgcolor: sentence.errorPosInfos?.length > 0 ? 'error.light' : 'success.light',
                            border: 1,
                            borderColor: sentence.errorPosInfos?.length > 0 ? 'error.main' : 'success.main'
                          }}>
                            <Typography variant="body2">{sentence.rawSent}</Typography>
                          </Paper>
                        </Grid>
                        <Grid item xs={12} md={6}>
                          <Typography variant="body2" color="text.secondary">修正句：</Typography>
                          <Paper sx={{ 
                            p: 1, 
                            bgcolor: 'success.light',
                            border: 1,
                            borderColor: 'success.main'
                          }}>
                            <Typography variant="body2" color="success.dark">
                              {sentence.correctedSent}
                            </Typography>
                          </Paper>
                        </Grid>
                      </Grid>

                      {/* 具体错误分析 */}
                      {sentence.errorPosInfos?.length > 0 && (
                        <Box>
                          <Typography variant="subtitle2" gutterBottom>错误详情:</Typography>
                          {sentence.errorPosInfos.map((error: any, errorIndex: number) => (
                            <Alert key={errorIndex} severity="warning" sx={{ mb: 1 }}>
                              <Box>
                                <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                                  错误类型: {error.errorTypeTitle}
                                </Typography>
                                {error.errToBBasicType && (
                                  <Typography variant="body2" sx={{ mb: 0.5 }}>
                                    基础类型: {error.errToBBasicType}
                                  </Typography>
                                )}
                                <Typography variant="body2">
                                  原文: <span style={{ textDecoration: 'line-through', color: 'red' }}>
                                    {error.orgChunk}
                                  </span>
                                  {' → '}
                                  <span style={{ color: 'green', fontWeight: 'bold' }}>
                                    {error.correctChunk}
                                  </span>
                                </Typography>
                                <Typography variant="body2" sx={{ mt: 1 }}>
                                  {error.reason}
                                </Typography>
                                {error.detailReason && error.detailReason !== error.reason && (
                                  <Typography variant="body2" sx={{ mt: 0.5, fontStyle: 'italic' }}>
                                    详细说明: {error.detailReason}
                                  </Typography>
                                )}
                                {error.errBaseInfo && error.errBaseInfo !== error.reason && (
                                  <Typography variant="body2" sx={{ mt: 0.5, color: 'text.secondary' }}>
                                    基础信息: {error.errBaseInfo}
                                  </Typography>
                                )}
                                {error.knowledgeExp && (
                                  <Typography variant="body2" sx={{ mt: 1, fontStyle: 'italic' }}>
                                    💡 知识要点: {error.knowledgeExp}
                                  </Typography>
                                )}
                                {error.cardSubtitle && (
                                  <Typography variant="body2" sx={{ mt: 0.5, color: 'primary.main', fontSize: '0.875rem' }}>
                                    💡 建议: {error.cardSubtitle}
                                  </Typography>
                                )}
                                {error.exampleCases && error.exampleCases.length > 0 && (
                                  <Box sx={{ mt: 2 }}>
                                    <Typography variant="body2" sx={{ fontWeight: 'bold', mb: 1 }}>
                                      📚 例句对比:
                                    </Typography>
                                    {error.exampleCases.map((example: any, exampleIndex: number) => (
                                      <Box key={exampleIndex} sx={{ mb: 1, p: 1, bgcolor: 'grey.50', borderRadius: 1 }}>
                                        <Typography variant="body2" sx={{ mb: 0.5 }}>
                                          <span style={{ color: 'red', textDecoration: 'line-through' }}>
                                            ❌ 错误: {example.error}
                                          </span>
                                        </Typography>
                                        <Typography variant="body2" sx={{ mb: 0.5 }}>
                                          <span style={{ color: 'green', fontWeight: 'bold' }}>
                                            ✅ 正确: {example.right}
                                          </span>
                                        </Typography>
                                        {example.rightTranslate && (
                                          <Typography variant="body2" sx={{ fontStyle: 'italic', color: 'text.secondary' }}>
                                            🔤 翻译: {example.rightTranslate}
                                          </Typography>
                                        )}
                                      </Box>
                                    ))}
                                  </Box>
                                )}
                              </Box>
                            </Alert>
                          ))}
                        </Box>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </>
            )}
          </>
        )}

        {/* 无数据状态 */}
        {result.status === 'completed' && !youdaoResult?.result && (
          <Alert severity="warning">
            批改已完成，但无法解析批改结果数据
          </Alert>
        )}

        {result.status === 'failed' && (
          <Alert severity="error">
            批改失败: {result.errorMessage || '系统异常，请重试'}
          </Alert>
        )}

        {result.status === 'processing' && (
          <Alert severity="info">
            正在批改中，请稍候...系统将自动刷新结果
          </Alert>
        )}

        {result.status === 'pending' && (
          <Alert severity="info">
            任务已提交，等待处理中...
          </Alert>
        )}
      </CardContent>
    </Card>
  );
};
import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  IconButton,
  Alert,
  Skeleton,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Tooltip,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  Paper,
  LinearProgress,
  Grid
} from '@mui/material';
import {
  CheckCircle as CheckIcon,
  Error as ErrorIcon,
  Warning as WarningIcon,
  Visibility as ViewIcon,
  Delete as DeleteIcon,
  Refresh as RefreshIcon,
  Pending as PendingIcon,
  School as ScoreIcon,
  Close as CloseIcon
} from '@mui/icons-material';
// import { useRequest } from 'alova/client';
import dayjs from 'dayjs';
import { essayCorrectionApi } from '../../../api/methods/essay-correction.methods';
import type { CorrectionResultResponse } from '../../../api/types/essay-correction.types';

interface CorrectionHistoryProps {
  onMessage: (message: string, severity?: 'success' | 'error' | 'warning' | 'info') => void;
}

export const CorrectionHistory: React.FC<CorrectionHistoryProps> = ({ onMessage }) => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [statusFilter, setStatusFilter] = useState<string>('');

  const [historyData, setHistoryData] = useState<any>({ items: [], total: 0, page: 1, size: 10 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<any>(null);
  const [deleting, setDeleting] = useState(false);
  const [retrying, setRetrying] = useState(false);
  
  // 详情显示相关状态
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);

  const fetchHistory = async () => {
    console.log('🔄 [CorrectionHistory] 开始获取批改历史');
    console.log('📝 [CorrectionHistory] 请求参数:', {
      page: page + 1,
      size: rowsPerPage,
      status: statusFilter || undefined
    });
    
    try {
      setLoading(true);
      setError(null);
      
      console.log('🚀 [CorrectionHistory] 调用API方法 getCorrectionHistory');
      const data = await essayCorrectionApi.getCorrectionHistory({
        page: page + 1,
        size: rowsPerPage,
        status: statusFilter || undefined
      });
      
      console.log('✅ [CorrectionHistory] API调用成功，收到数据:', data);
      console.log('📊 [CorrectionHistory] 数据类型检查:', {
        dataType: typeof data,
        isArray: Array.isArray(data),
        hasItems: data && data.items,
        itemsType: data && data.items ? typeof data.items : 'undefined',
        itemsLength: data && data.items ? data.items.length : 'N/A'
      });
      
      // 🔧 修复：如果data是数组格式，需要转换为组件期望的格式
      let processedData = data;
      if (Array.isArray(data)) {
        console.log('🔄 [CorrectionHistory] 检测到数组格式，转换为组件期望格式');
        processedData = {
          items: data.map((task: any) => {
            // 解析resultJson字段获取详细批改数据
            let correctionData = null;
            if (task.resultJson && typeof task.resultJson === 'string') {
              try {
                correctionData = JSON.parse(task.resultJson);
                console.log('🎯 [CorrectionHistory] 成功解析任务', task.id, '的resultJson');
                console.log('📊 [CorrectionHistory] resultJson数据结构:', {
                  hasScore: correctionData && 'score' in correctionData,
                  hasResult: correctionData && 'result' in correctionData,
                  hasSuccess: correctionData && 'success' in correctionData,
                  correctionType: task.correctionType // 1=文本, 2=图片
                });
              } catch (e) {
                console.warn('⚠️ [CorrectionHistory] 解析任务', task.id, '的resultJson失败:', e);
              }
            }
            
            return {
              taskId: task.id,
              status: task.status === 2 ? 'completed' : task.status === 1 ? 'processing' : task.status === 3 ? 'failed' : 'pending',
              originalContent: task.content || '图片批改任务',
              correctionData: correctionData, // 保存解析后的详细数据
              errorMessage: task.status === 3 ? task.resultJson : null,
              createdTime: task.createdAt || task.created_at,
              completedTime: task.updatedAt || task.updated_at,
              // 保存原始任务数据，用于详情显示
              rawTaskData: task,
              correctionType: task.correctionType // 添加批改类型标识
            };
          }),
          total: data.length,
          page: page + 1,
          size: rowsPerPage
        };
        console.log('🎯 [CorrectionHistory] 转换后的数据:', processedData);
      }
      
      setHistoryData(processedData);
      
      console.log('📋 [CorrectionHistory] 更新组件状态完成，当前historyData:', processedData);
      
    } catch (err: any) {
      console.error('❌ [CorrectionHistory] API调用失败:', err);
      console.error('📋 [CorrectionHistory] 错误详情:', {
        message: err.message,
        stack: err.stack,
        name: err.name
      });
      setError(err);
    } finally {
      setLoading(false);
      console.log('🏁 [CorrectionHistory] fetchHistory执行完成');
    }
  };

  const deleteTask = async (taskId: number) => {
    try {
      setDeleting(true);
      await essayCorrectionApi.deleteCorrectionTask(taskId);
    } finally {
      setDeleting(false);
    }
  };

  const retryTask = async (taskId: number) => {
    try {
      setRetrying(true);
      await essayCorrectionApi.retryCorrectionTask(taskId);
    } finally {
      setRetrying(false);
    }
  };

  // 初始加载和依赖更新时重新获取数据
  useEffect(() => {
    fetchHistory();
  }, [page, rowsPerPage, statusFilter]);

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleStatusFilterChange = (event: any) => {
    setStatusFilter(event.target.value);
    setPage(0);
  };

  const handleDelete = async (taskId: number) => {
    if (!window.confirm('确定要删除这条批改记录吗？')) {
      return;
    }

    try {
      await deleteTask(taskId);
      onMessage('删除成功', 'success');
      fetchHistory();
    } catch (error: any) {
      onMessage('删除失败：' + (error.message || '未知错误'), 'error');
    }
  };

  const handleRetry = async (taskId: number) => {
    try {
      await retryTask(taskId);
      onMessage('重试任务已提交', 'success');
      fetchHistory();
    } catch (error: any) {
      onMessage('重试失败：' + (error.message || '未知错误'), 'error');
    }
  };

  const handleViewDetails = (taskId: number) => {
    console.log('🔍 [CorrectionHistory] 查看详情，任务ID:', taskId);
    
    // 从当前历史数据中找到对应的任务
    const task = historyData.items.find((item: any) => item.taskId === taskId);
    if (task) {
      console.log('🎯 [CorrectionHistory] 找到任务数据:', task);
      setSelectedTask(task);
      setDetailDialogOpen(true);
    } else {
      console.error('❌ [CorrectionHistory] 未找到任务数据，任务ID:', taskId);
    }
  };

  const handleCloseDetails = () => {
    console.log('🔍 [CorrectionHistory] 关闭详情');
    setDetailDialogOpen(false);
    setSelectedTask(null);
  };

  const getStatusChip = (status: string) => {
    switch (status) {
      case 'completed':
        return (
          <Chip 
            icon={<CheckIcon />} 
            label="已完成" 
            color="success" 
            size="small"
          />
        );
      case 'processing':
        return (
          <Chip 
            icon={<WarningIcon />}
            label="处理中" 
            color="warning" 
            size="small"
          />
        );
      case 'failed':
        return (
          <Chip 
            icon={<ErrorIcon />} 
            label="失败" 
            color="error" 
            size="small"
          />
        );
      case 'pending':
        return (
          <Chip 
            icon={<PendingIcon />}
            label="等待中" 
            color="default" 
            size="small"
          />
        );
      default:
        return (
          <Chip 
            label={status} 
            color="default" 
            size="small"
          />
        );
    }
  };

  const formatDate = (dateString: string) => {
    return dayjs(dateString).format('YYYY-MM-DD HH:mm:ss');
  };

  const truncateContent = (content: string, maxLength: number = 50) => {
    if (content.length <= maxLength) return content;
    return content.substring(0, maxLength) + '...';
  };

  if (loading && !historyData?.items?.length) {
    return (
      <Box>
        {[...Array(5)].map((_, index) => (
          <Skeleton key={index} variant="rectangular" height={60} sx={{ mb: 1 }} />
        ))}
      </Box>
    );
  }

  if (error) {
    return (
      <Alert 
        severity="error"
        action={
          <IconButton color="inherit" size="small" onClick={fetchHistory}>
            <RefreshIcon />
          </IconButton>
        }
      >
        加载批改历史失败，请重试
      </Alert>
    );
  }

  return (
    <>
      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6">批改历史</Typography>
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
              <FormControl size="small" sx={{ minWidth: 120 }}>
                <InputLabel>状态筛选</InputLabel>
                <Select
                  value={statusFilter}
                  label="状态筛选"
                  onChange={handleStatusFilterChange}
                >
                  <MenuItem value="">全部</MenuItem>
                  <MenuItem value="completed">已完成</MenuItem>
                  <MenuItem value="processing">处理中</MenuItem>
                  <MenuItem value="failed">失败</MenuItem>
                  <MenuItem value="pending">等待中</MenuItem>
                </Select>
              </FormControl>
              <Button
                variant="outlined"
                startIcon={<RefreshIcon />}
                onClick={fetchHistory}
                disabled={loading}
              >
                刷新
              </Button>
            </Box>
          </Box>

          {historyData?.items && historyData.items.length > 0 ? (
            <>
              {console.log('🎯 [CorrectionHistory] 渲染数据表格，historyData:', historyData)}
              {console.log('📋 [CorrectionHistory] 渲染条件满足：items存在且长度>0，长度=', historyData.items.length)}
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>任务ID</TableCell>
                      <TableCell>内容预览</TableCell>
                      <TableCell>状态</TableCell>
                      <TableCell>创建时间</TableCell>
                      <TableCell>完成时间</TableCell>
                      <TableCell align="center">操作</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {historyData.items.map((item: CorrectionResultResponse) => (
                      <TableRow key={item.taskId}>
                        <TableCell>{item.taskId}</TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Tooltip title={item.originalContent}>
                              <span>{truncateContent(item.originalContent)}</span>
                            </Tooltip>
                            {item.correctionType === 2 && (
                              <Chip 
                                size="small" 
                                label="图片" 
                                color="info" 
                                variant="outlined"
                                sx={{ fontSize: '0.75rem' }}
                              />
                            )}
                            {item.correctionType === 1 && (
                              <Chip 
                                size="small" 
                                label="文本" 
                                color="primary" 
                                variant="outlined"
                                sx={{ fontSize: '0.75rem' }}
                              />
                            )}
                          </Box>
                        </TableCell>
                        <TableCell>{getStatusChip(item.status)}</TableCell>
                        <TableCell>{formatDate(item.createdTime)}</TableCell>
                        <TableCell>
                          {item.completedTime ? formatDate(item.completedTime) : '-'}
                        </TableCell>
                        <TableCell align="center">
                          <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1 }}>
                            {item.status === 'completed' && (
                              <Tooltip title="查看结果">
                                <IconButton 
                                  size="small" 
                                  color="primary"
                                  onClick={() => handleViewDetails(item.taskId)}
                                >
                                  <ViewIcon />
                                </IconButton>
                              </Tooltip>
                            )}
                            {item.status === 'failed' && (
                              <Tooltip title="重试">
                                <IconButton 
                                  size="small" 
                                  color="warning"
                                  disabled={retrying}
                                  onClick={() => handleRetry(item.taskId)}
                                >
                                  <RefreshIcon />
                                </IconButton>
                              </Tooltip>
                            )}
                            <Tooltip title="删除">
                              <IconButton 
                                size="small" 
                                color="error"
                                disabled={deleting}
                                onClick={() => handleDelete(item.taskId)}
                              >
                                <DeleteIcon />
                              </IconButton>
                            </Tooltip>
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>

              <TablePagination
                component="div"
                count={historyData.total}
                page={page}
                onPageChange={handleChangePage}
                rowsPerPage={rowsPerPage}
                onRowsPerPageChange={handleChangeRowsPerPage}
                rowsPerPageOptions={[5, 10, 25, 50]}
                labelRowsPerPage="每页行数:"
                labelDisplayedRows={({ from, to, count }) => 
                  `${from}-${to} 共 ${count !== -1 ? count : `超过 ${to}`} 条`
                }
              />
            </>
          ) : (
            <>
              {console.log('⚠️ [CorrectionHistory] 渲染条件不满足，显示空状态')}
              {console.log('📊 [CorrectionHistory] 条件检查详情:', {
                historyData: historyData,
                hasHistoryData: !!historyData,
                hasItems: historyData?.items,
                itemsType: typeof historyData?.items,
                itemsLength: historyData?.items?.length,
                isArray: Array.isArray(historyData?.items)
              })}
              <Alert severity="info">
                暂无批改历史记录。开始提交作文进行批改吧！
              </Alert>
            </>
          )}
        </CardContent>
      </Card>

      {/* 详情弹窗 */}
      <Dialog 
        open={detailDialogOpen} 
        onClose={handleCloseDetails}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle>
          批改详情
        </DialogTitle>
        <DialogContent>
          {selectedTask && selectedTask.correctionData && (
            <CorrectionTaskDetail 
              task={selectedTask}
              onClose={handleCloseDetails}
            />
          )}
          {selectedTask && !selectedTask.correctionData && (
            <Alert severity="info">
              暂无详细批改数据
            </Alert>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

// 详情显示组件
interface CorrectionTaskDetailProps {
  task: any;
  onClose: () => void;
}

const CorrectionTaskDetail: React.FC<CorrectionTaskDetailProps> = ({ task, onClose }) => {
  const youdaoResult = task.correctionData;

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

  if (!youdaoResult?.result) {
    return (
      <Alert severity="info">
        暂无详细批改数据
      </Alert>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6">批改结果</Typography>
        <IconButton size="small" onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </Box>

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

      {/* 详细评分 */}
      {youdaoResult.result.allFeatureScore && (
        <>
          <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 'bold' }}>
            详细评分分析:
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
              
              return (
                <Grid item xs={6} sm={4} md={3} key={key}>
                  <Paper sx={{ p: 1.5, textAlign: 'center' }}>
                    <Typography variant="body1" color="primary" sx={{ fontWeight: 'bold' }}>
                      {typeof value === 'number' ? value.toFixed(1) : value}
                    </Typography>
                    <Typography variant="caption" sx={{ fontSize: '0.75rem' }}>
                      {scoreLabels[key] || key}
                    </Typography>
                  </Paper>
                </Grid>
              );
            })}
          </Grid>
        </>
      )}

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
    </Box>
  );
};
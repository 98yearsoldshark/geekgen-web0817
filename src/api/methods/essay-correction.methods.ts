import alova from '../index';
import type { 
  TextCorrectionRequest,
  ImageCorrectionRequest,
  CorrectionTaskResponse,
  CorrectionResultResponse,
  CorrectionHistoryResponse
} from '../types/essay-correction.types';

// 状态映射函数
const getStatusString = (status: number): 'pending' | 'processing' | 'completed' | 'failed' => {
  switch (status) {
    case 0: return 'pending';
    case 1: return 'processing';
    case 2: return 'completed';
    case 3: return 'failed';
    default: return 'pending';
  }
};

export const essayCorrectionApi = {
  // 提交文本批改（异步）
  submitTextCorrection: (data: TextCorrectionRequest) => 
    alova.Post('/api/essay-correction/text', data, {
      transformData: (response: any) => {
        if (response.code === 200 && response.data) {
          return response.data;
        }
        return response;
      }
    }),

  // 提交图片批改（异步）
  submitImageCorrection: (data: ImageCorrectionRequest) => 
    alova.Post('/api/essay-correction/image', {
      content: data.content,
      title: data.title,
      type: 'IMAGE'
    }, {
      transformData: (response: any) => {
        if (response.code === 200 && response.data) {
          return response.data;
        }
        return response;
      }
    }),

  // 同步文本批改（兼容性保留）
  submitTextCorrectionSync: (data: TextCorrectionRequest) => 
    alova.Post('/api/essay-correction/text/sync', data),

  // 同步图片批改（兼容性保留）
  submitImageCorrectionSync: (data: ImageCorrectionRequest) => 
    alova.Post('/api/essay-correction/image/sync', {
      content: data.content,
      title: data.title,
      type: 'IMAGE'
    }),

  // 获取批改结果
  getCorrectionResult: (taskId: number) => 
    alova.Get(`/api/essay-correction/task/${taskId}`, {
      cacheFor: null, // 禁用缓存，确保获取最新数据
      transformData: (data: any) => {
        console.log('🎯 [API-getCorrectionResult] 原始响应数据:', data);
        
        // 由于alova响应拦截器返回json.data，这里data就是后端的data字段内容
        
        // 检查是否有result字段（完整的批改结果）
        if (data && data.result) {
          const backendData = data.result;
          
          let correctionData = null;
          
          // 特殊处理图片批改：corrections字段包含嵌套的JSON字符串
          if (backendData.corrections && typeof backendData.corrections === 'string') {
            try {
              
              // 图片批改的标准结构：{"score": null, "result": {...}, "success": true, ...}
              correctionData = parsedCorrections;
              
            } catch (e) {
              console.error('解析corrections失败:', e);
              correctionData = null;
            }
          }
          // 处理其他可能的数据格式
          else if (backendData.resultJson && typeof backendData.resultJson === 'string') {
            try {
            } catch (e) {
              console.error('解析resultJson失败:', e);
              correctionData = null;
            }
          }
          
          const result = {
            taskId: backendData.taskId || data.taskId || taskId,
            status: getStatusString(data.status || 2), // 使用外层的status
            originalContent: backendData.originalContent || '图片批改任务',
            correctionData: correctionData,
            errorMessage: backendData.errorMessage,
            createdTime: data.createdAt,
            completedTime: data.updatedAt
          };
          
          
          return result;
        }
        
        // 如果没有result字段，检查是否是任务信息（data直接是任务对象）
        if (data && data.id) {
          const taskData = data;
          
          let correctionData = null;
          // 解析resultJson字段（这是实际的批改结果JSON字符串）
          if (taskData.resultJson && typeof taskData.resultJson === 'string') {
            try {
              correctionData = JSON.parse(taskData.resultJson);
            } catch (e) {
              console.warn('解析resultJson失败:', e);
              correctionData = null;
            }
          }
          
          return {
            taskId: taskData.id,
            status: getStatusString(taskData.status || 2),
            originalContent: taskData.content || '图片批改任务',
            correctionData: correctionData,
            errorMessage: taskData.status === 3 ? taskData.resultJson : null,
            createdTime: taskData.createdAt || taskData.created_at,
            completedTime: taskData.updatedAt || taskData.updated_at
          };
        }
        
        console.error('响应格式不匹配:', data);
        return {
          taskId: taskId,
          status: 'failed' as const,
          originalContent: '未知内容',
          correctionData: null,
          errorMessage: '数据格式异常',
          createdTime: new Date().toISOString(),
          completedTime: new Date().toISOString()
        };
      }
    }),

  // 获取批改历史
  getCorrectionHistory: (params: {
    page: number;
    size: number;
    status?: string;
  }) => 
    alova.Get('/api/essay-correction/tasks', {
      params,
      transformData: (response: any) => {
        console.log('🌐 [API-getCorrectionHistory] 原始响应数据:', response);
        // 由于alova响应拦截器返回json.data，这里response就是后端的data字段内容
        
        if (response && Array.isArray(response)) {
          // 转换后端数组格式为前端期望的分页格式
          const items = response.map((task: any) => {
            console.log('处理任务数据:', task);
            return {
              taskId: task.id,
              status: getStatusString(task.status || 2),
              originalContent: task.content || '图片批改任务',
              correctionData: null, // 历史列表不显示详细结果
              errorMessage: null,
              createdTime: task.createdAt || task.created_at, // 兼容两种字段名
              completedTime: task.updatedAt || task.updated_at // 兼容两种字段名
            };
          });
          
          const result = {
            items,
            total: items.length, // 注意：这里假设返回的是当前页的数据
            page: params.page,
            size: params.size
          };
          return result;
        }
      }
    }),

  // 获取批改结果列表
  getCorrectionResults: (params: {
    page?: number;
    size?: number;
  } = {}) => 
    alova.Get('/api/essay-correction/results', {
      params: {
        page: 1,
        size: 10,
        ...params
      },
      transformData: (response: any) => {
        if (response.code === 200 && response.data) {
          return response.data;
        }
        return response;
      }
    }),

  // 删除批改记录
  deleteCorrectionTask: (taskId: number) => 
    alova.Delete(`/api/essay-correction/task/${taskId}`),

  // 重试失败任务
  retryCorrectionTask: (taskId: number) => 
    alova.Post(`/api/essay-correction/task/${taskId}/retry`),

  // 健康检查
  healthCheck: () => 
    alova.Get('/api/essay-correction/health')
};
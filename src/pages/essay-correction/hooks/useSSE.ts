import { useEffect, useState, useCallback, useRef } from 'react';
import { BASE_URL } from '../../../api/constants';

interface SSEMessage {
  type: string;
  data: any;
  taskId?: number;
}

interface UseSSEOptions {
  onMessage?: (message: SSEMessage) => void;
  onError?: (error: Event) => void;
  onOpen?: () => void;
  onClose?: () => void;
}

export const useSSE = (endpoint: string, options: UseSSEOptions = {}) => {
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const eventSourceRef = useRef<EventSource | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttempts = useRef(0);
  const maxReconnectAttempts = 5;
  const reconnectDelay = 3000;

  const connect = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }

    const token = localStorage.getItem('token');
    if (!token) {
      setError('未找到认证令牌');
      return;
    }

    try {
      // 构建SSE URL，将token作为查询参数
      const url = new URL(endpoint, BASE_URL);
      url.searchParams.set('token', token);

      const eventSource = new EventSource(url.toString());
      eventSourceRef.current = eventSource;

      eventSource.onopen = () => {
        setIsConnected(true);
        setError(null);
        reconnectAttempts.current = 0;
        options.onOpen?.();
        console.log('SSE连接已建立:', endpoint);
      };

      eventSource.onmessage = (event) => {
        try {
          const message: SSEMessage = JSON.parse(event.data);
          options.onMessage?.(message);
        } catch (error) {
          console.error('解析SSE消息失败:', error);
        }
      };

      eventSource.onerror = (event) => {
        setIsConnected(false);
        setError('SSE连接错误');
        options.onError?.(event);
        
        // 自动重连逻辑
        if (reconnectAttempts.current < maxReconnectAttempts) {
          reconnectAttempts.current++;
          console.log(`SSE连接断开，${reconnectDelay}ms后尝试第${reconnectAttempts.current}次重连`);
          
          reconnectTimeoutRef.current = setTimeout(() => {
            connect();
          }, reconnectDelay);
        } else {
          console.error('SSE重连次数已达上限，停止重连');
          setError('连接失败，请手动刷新页面');
        }
      };

      // 监听自定义事件类型
      eventSource.addEventListener('essay_correction_result', (event) => {
        try {
          const message: SSEMessage = {
            type: 'essay_correction_result',
            data: JSON.parse(event.data)
          };
          options.onMessage?.(message);
        } catch (error) {
          console.error('解析批改结果消息失败:', error);
        }
      });

      eventSource.addEventListener('task_status_update', (event) => {
        try {
          const message: SSEMessage = {
            type: 'task_status_update',
            data: JSON.parse(event.data)
          };
          options.onMessage?.(message);
        } catch (error) {
          console.error('解析任务状态更新消息失败:', error);
        }
      });

    } catch (error) {
      console.error('创建SSE连接失败:', error);
      setError('创建连接失败');
    }
  }, [endpoint, options]);

  const disconnect = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }
    
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
    
    setIsConnected(false);
    options.onClose?.();
  }, [options]);

  const reconnect = useCallback(() => {
    disconnect();
    reconnectAttempts.current = 0;
    connect();
  }, [connect, disconnect]);

  useEffect(() => {
    connect();
    
    return () => {
      disconnect();
    };
  }, [connect, disconnect]);

  // 页面可见性变化时的处理
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        // 页面隐藏时暂停重连
        if (reconnectTimeoutRef.current) {
          clearTimeout(reconnectTimeoutRef.current);
          reconnectTimeoutRef.current = null;
        }
      } else {
        // 页面显示时检查连接状态
        if (!isConnected && reconnectAttempts.current < maxReconnectAttempts) {
          connect();
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isConnected, connect]);

  return {
    isConnected,
    error,
    reconnect,
    disconnect
  };
};

// 专门用于监听批改结果的hook
export const useEssayCorrectionSSE = (userId: number, onCorrectionComplete?: (data: any) => void) => {
  return useSSE(`/api/essay-correction/sse/${userId}`, {
    onMessage: (message) => {
      if (message.type === 'essay_correction_result') {
        onCorrectionComplete?.(message.data);
      }
    },
    onError: (error) => {
      console.error('批改结果SSE连接错误:', error);
    }
  });
};

// 监听特定任务结果的hook
export const useTaskResultSSE = (taskId: number, onResult?: (data: any) => void) => {
  return useSSE(`/api/essay-correction/task/${taskId}/listen`, {
    onMessage: (message) => {
      if (message.type === 'task_result' || message.type === 'essay_correction_result') {
        onResult?.(message.data);
      }
    },
    onError: (error) => {
      console.error('任务结果SSE连接错误:', error);
    }
  });
};
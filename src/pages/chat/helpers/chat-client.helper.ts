import {ChatMessage, ChatSSEMessage} from "../types.ts";
import {SSE} from "sse.js";
import {BASE_URL} from "../../../api/constants.ts";
import scrollToBottom from "./scroll-to-bottom.helper.ts";
import {toast} from "../../../common/utils/toast.util.tsx";
import {createChatTask} from "../../../api/methods/chat.methods.ts";

export class ChatClient {
  setEmpty: (messages: ChatMessage[]) => void;
  setGenerating: (messages: ChatMessage[]) => void;
  setLoading: (messages: ChatMessage[]) => void;

  constructor(
    setEmpty: (messages: ChatMessage[]) => void,
    setGenerating: (messages: ChatMessage[]) => void,
    setLoading: (messages: ChatMessage[]) => void
  ) {
    this.setEmpty = setEmpty;
    this.setGenerating = setGenerating;
    this.setLoading = setLoading;
  }

  generate(prompt: string, messages: ChatMessage[]) {
    const sseRequest = (taskId: number, beginningMessages: ChatMessage[]) => {
      // SSE请求
      const source = new SSE(
        `${BASE_URL}/chat/completion?taskId=${taskId}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem("token")}`
          }
        }
      );
      // 流式获取响应
      let responseContent = '';
      source.addEventListener("message", (event: MessageEvent<string>) => {
        const message = JSON.parse(event.data) as ChatSSEMessage;
        const newMessages: ChatMessage[] = [
          ...beginningMessages,
          { role: 'assistant', content: responseContent }
        ];
        if (message.status === 'end') {
          this.setEmpty(newMessages);
        } else if (message.status === 'ing') {
          responseContent += message.data;
          this.setGenerating(newMessages);
        } else {
          // 错误处理
          toast.error(`请求出错了：${message.data}`);
          this.setEmpty(messages); // 还原
        }
        // 自动滚动到最底部
        scrollToBottom();
      });
      // 处理错误情况
      source.addEventListener("error", (event: MessageEvent<string>) => {
        if (event.data === "waiting") {
          // 1秒后重试
          setTimeout(() => {
            sseRequest(taskId, beginningMessages);
          }, 1000);
        } else {
          // 错误处理
          toast.error(`请求出错了：${event.data}`);
          this.setEmpty(messages); // 还原
        }
      });
    }

    const beginningMessages: ChatMessage[] = [
      ...messages,
      { role: 'user', content: prompt }
    ];
    // 更新
    this.setLoading([
      ...beginningMessages,
      { role: 'assistant', content: "加载中......" }
    ]);

    createChatTask(prompt).then((response) => {
      const taskId = response.taskId;
      setTimeout(() => {
        sseRequest(taskId, beginningMessages);
      }, 200)
    }).catch((error: Error) => {
      toast.error('创建对话失败: '+error.message);
      console.log(error)
      this.setEmpty(messages);
    });
  }
}
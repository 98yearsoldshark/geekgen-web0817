import alova from "../index.ts";
import {CreateChatTaskVO} from "../types/chat.types.ts";

export const createChatTask =
  (question: string) => alova.Post<CreateChatTaskVO>('/chat/tasks', {question})

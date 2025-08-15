import alova from "../index.ts";
import {Class, CreateTaskDTO, StudentTaskVO, TeacherTaskVO} from "../types/class.types.ts";
import {ArticleInfo} from "../types/article.types.ts";

// 老师创建班级
export const teacherCreateClass =
  (className: string) => alova.Post<null>('/class/t/classes', {className})

// 老师查询班级
export const teacherGetClasses =
  () => alova.Get<Class[]>('/class/t/classes')

export const teacherUpdateClass =
  (id: number, className: string) => alova.Put<null>(`/class/t/classes/${id}`, {className})

// 老师创建任务
export const teacherCreateTask =
  (createTaskDTO: CreateTaskDTO) => alova.Post<null>('/class/t/tasks', createTaskDTO)

// 老师查询任务
export const teacherGetTasks =
  () => alova.Get<TeacherTaskVO[]>('/class/t/tasks')

// 老师查询任务文章
export const teacherGetTaskDetail =
  (id: number) => alova.Get<ArticleInfo>(`/class/t/tasks/${id}`)

// 学生加入班级
export const studentJoinClass =
  (classCode: string) => alova.Post<null>('/class/s/classes', {classCode})

// 学生查询班级
export const studentGetClasses =
  () => alova.Get<Class[]>('/class/s/classes')

// 学生查询任务
export const studentGetTasks =
  () => alova.Get<StudentTaskVO[]>('/class/s/tasks')

// 学生查询任务文章
export const studentGetTaskDetail =
  (id: number) => alova.Get<ArticleInfo>(`/class/s/tasks/${id}`)

// 学生完成任务
export const studentFinishTask =
  (taskId: number) => alova.Post<null>('/class/s/tasks', {taskId})

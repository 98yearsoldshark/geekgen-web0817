export interface CreateTaskDTO {
  classCode: string;
  type: 'article';
  title: string;
  content: string;
}

export interface Class {
  id: number;
  code: string;
  name: string;
  teacherName: string;
  studentCount: number;
}

export interface TeacherTaskVO {
  id: number;
  type: 'article';
  title: string;
  className: string;
  studentCount: number;
  finishCount: number;
  time: string;
}

export type StudentTaskStatus = "unfinished" | "finished";

export interface StudentTaskVO {
  id: number;
  type: 'article';
  title: string;
  className: string;
  time: string;
  status: StudentTaskStatus;
}

export interface UserSignUpData {
  username: string;
  password: string;
  level: UserLevel;
  role: UserRole;
  school: string;
  name: string;
}

export interface AuthInfo {
  token: string;
  role: UserRole;
  level: UserLevel;
}

export type UserRole = "teacher" | "student";

export type UserLevel = "小学" | "初中" | "高中" | "四级" | "六级" | "考研";

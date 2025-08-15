import ClassStudent from "./class-student.tsx";
import ClassTeacher from "./class-teacher.tsx";
import {UserRole} from "../../../api/types/auth.types.ts";

export default function ClassMain () {

  // role: 0是学生，1是老师
  const role = localStorage.getItem('user:role') as UserRole;

  // 学生端
  if (role === "student") {
    return (<ClassStudent />);
  }

  // 教师端
  if (role === "teacher") {
    return (<ClassTeacher />);
  }

  return (<></>);

}
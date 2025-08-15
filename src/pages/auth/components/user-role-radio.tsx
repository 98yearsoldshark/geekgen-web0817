import React from "react";
import {UserRole} from "../../../api/types/auth.types.ts";

interface Props {
  label: string;
  value: UserRole;
  onChange: (value: UserRole) => void;
}

export default function UserRoleRadio ({label, value, onChange}: Props) {
  return (
    <div className="w-fit h-10 flex items-center rounded-md border-2 border-black self-start">
      {/* label */}
      <div className="w-20 py-1 h-full text-center text-lg border-r-2 border-black">
        {label}
      </div>
      {/* input */}
      <div className=" h-full relative flex items-center">
        <div className={`w-20 h-full bg-black pointer-events-none absolute top-0 transition-all duration-300`}
             style={{left: `${value ==="student" ? 0 : 5}rem`}}>
        </div>
        <span className={`w-20 h-full px-2 py-1 relative text-center ${value === "student" ? 'text-white' : ''}`}
              onClick={() => onChange("student")}>
          {"学生"}
        </span>
        <span className={`w-20 h-full px-2 py-1 relative text-center ${value === "teacher" ? 'text-white' : ''}`}
              onClick={() => onChange("teacher")}>
          {"老师"}
        </span>
      </div>
    </div>
  );
}
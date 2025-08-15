import {toast} from "../../../common/utils/toast.util.tsx";
import React, {useState} from "react";
import {useLocation, useNavigate} from "react-router-dom";
import {teacherUpdateClass} from "../../../api/methods/class.methods.ts";

function ClassUpdateClass () {

  const navigate = useNavigate();
  const location = useLocation();
  const {classId, className: preClassName} = location.state as {classId: number, className: string} || {classId: null, className: null};
  const [className, setClassName] = useState<string>('');

  if (classId === null || preClassName === null) {
    navigate('/class');
    return <></>;
  }

  return (
    <div className="w-11/12 px-3 my-[72px] flex flex-col items-center gap-4">
      {/* 标题 */}
      <p className="absolute top-5 w-full text-center text-3xl font-bold">修改班级</p>

      <div className="w-full flex flex-col gap-4">
        {/* 当前班级名称 */}
        <p>当前班级名称：{preClassName}</p>
        {/* 修改班级名称 */}
        <p>新的班级名称：</p>
        <input className="w-full h-16 px-2 py-1 border-2 border-black rounded-md text-[18px]"
               placeholder="请输入新的班级名称"
               value={className}
               onChange={(event) => setClassName(event.target.value)}
        />

        <div className="btn-trans btn-scale-sm w-full py-2 px-3 my-2 bg-white rounded-lg shadow-md border-black
        border-2 flex items-center justify-center hover:shadow-lg text-2xl font-bold"
             onClick={() => {
               if (className.trim() === '') {
                 toast.error('班级名称不能为空');
                 return;
               }

               teacherUpdateClass(classId, className)
                 .then(() => {
                   toast.info('班级修改成功');
                   navigate(-1);
                 })
                 .catch((error: Error) => {
                   toast.error(`班级修改失败：${error.message}`);
                 });
             }}
        >
          确认
        </div>
      </div>
    </div>
  );
}

export default ClassUpdateClass;
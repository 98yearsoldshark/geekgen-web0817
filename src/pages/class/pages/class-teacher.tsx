import React from "react";
import {useNavigate} from "react-router-dom";
import {useRequest} from "alova/client";
import {
  teacherGetClasses,
  teacherGetTasks
} from "../../../api/methods/class.methods.ts";
import ScreenLoading from "../../../common/components/loader/screen-loading.tsx";
import SingleWordCard from "../../../common/components/card/single-word-card.tsx";
import {ArticleLocationState} from "../../article/types.ts";

export default function ClassTeacher () {

  const navigate = useNavigate();

  const {loading: classesLoading, error: classesError, data: classesData} = useRequest(teacherGetClasses(), {force: true});
  const {loading: tasksLoading, error: tasksError, data: tasksData} = useRequest(teacherGetTasks(), {force: true});

  if (classesLoading || tasksLoading || classesData === undefined || tasksData === undefined) {
    return <ScreenLoading />;
  }
  if (classesError || tasksError) {
    throw new Error('获取数据错误');
  }

  const taskTypeMap = {
    'article': '文章'
  };

  return (
    <div className="w-11/12 px-3 my-[72px] flex flex-col items-center gap-4">
      {/* 标题 */}
      <p className="absolute top-5 w-full text-center text-3xl font-bold">教师端</p>

      {/* 所在班级 */}
      <p className="w-full text-center text-2xl font-bold">班级</p>
      {/* 创建班级 */}
      <div className="btn-trans btn-scale-sm w-full p-3 bg-white rounded-lg shadow-md border-black
          border-2 flex items-center justify-center hover:shadow-lg text-3xl font-bold relative"
           onClick={() => navigate('/class/create_class')}
      >
        创建班级
        <span className="absolute right-10">🤗</span>
      </div>
      {
        classesData.length === 0 &&
        <p>暂未创建班级</p>
      }
      {
        classesData.map((classItem, index) =>
          <div key={index}
               className="w-full p-4 my-2 bg-white rounded-lg shadow-md border-black border-2 flex items-center justify-between gap-2 hover:shadow-lg">
            <div>
              <h2 className="text-lg font-bold ">{classItem.name}</h2>
              <p>班级码：{classItem.code}</p>
              <p>已加入学生数：{classItem.studentCount}</p>
            </div>
            <button className="btn-trans px-4 py-2 mr-3 border-black border-2 rounded-md font-bold text-xl"
              onClick={() => navigate('/class/update_class', {state:{classId: classItem.id, className: classItem.name}})}
            >
              修改班级
            </button>
          </div>
        )
      }

      {/* 未完成的任务 */}
      <p className="w-full text-center text-2xl font-bold">已发布任务</p>
      {/* 发布任务 */}
      <div className="btn-trans btn-scale-sm w-full p-3 bg-white rounded-lg shadow-md border-black
          border-2 flex items-center justify-center hover:shadow-lg text-3xl font-bold relative"
           onClick={() => navigate('/class/create_task', { state: { classes: classesData } })}
      >
        发布任务
        <span className="absolute right-10">📢</span>
      </div>
      {
        tasksData.length === 0 &&
        <p>暂无发布任务</p>
      }
      {
        tasksData.map((taskItem, index) =>
          <div key={index}
               className="btn-trans btn-scale-sm w-full p-2 my-2 bg-white rounded-lg shadow-md border-black border-2 flex flex-col gap-2 hover:shadow-lg"
               onClick={() => {
                 navigate('/article', {state: {type: 'task', articleId: taskItem.id} as ArticleLocationState})
               }}
          >
            <h2 className="text-lg font-bold ">{taskItem.title}</h2>
            <div className="flex flex-wrap gap-2">
              <SingleWordCard word={taskItem.className} />
              <SingleWordCard word={taskTypeMap[taskItem.type]} />
              <SingleWordCard word={taskItem.time} />
            </div>
            <h2 className="text-lg font-bold ">已完成人数：{taskItem.finishCount}</h2>
          </div>
        )
      }
    </div>
  );

}
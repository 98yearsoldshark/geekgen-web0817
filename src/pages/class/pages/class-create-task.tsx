import {useLocation, useNavigate} from "react-router-dom";
import React, {useState} from "react";
import {toast} from "../../../common/utils/toast.util.tsx";
import {teacherCreateTask} from "../../../api/methods/class.methods.ts";
import Select from "../../../common/components/select.tsx";
import {Class, CreateTaskDTO} from "../../../api/types/class.types.ts";
import { recognizeTextFromImage } from "../../../api/methods/tool.methods.ts";

export default function ClassCreateTask () {

  const navigate= useNavigate();

  const location = useLocation();
  const {classes}: {classes: Class[]} = location.state || {classes: []};
  const classesOptions = classes.map((classItem) => ({
    'label': classItem.name,
    'value': classItem.code
  }));
  const initialSelectedClassCode = classes.length > 0 ? classes[0].code : '';
  const [selectedClassCode, setSelectedClassCode] = useState<string>(initialSelectedClassCode);

  const [selectedType, setSelectedType] = useState<string>('article');
  const typeOptions = [
    { label: '文章', value: 'article' }
  ];

  const [title, setTitle] = useState<string>('');
  const [content, setContent] = useState<string>('');
  const [isImageUploadVisible, setIsImageUploadVisible] = useState<boolean>(false);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [isCreatingTask, setIsCreatingTask] = useState<boolean>(false);

  const handleImageUpload = (file: File) => {
    setIsProcessing(true);
    recognizeTextFromImage(file)
      .then(({ text }) => {
        setContent((prevContent) => prevContent + text);
        setIsImageUploadVisible(false);
        toast.info('图片识别成功，文本已追加到任务内容中');
      })
      .catch((error: Error) => {
        toast.error(`图片识别失败：${error.message}`);
      })
      .finally(() => {
        setIsProcessing(false);
      });
  };

  return (
    <div className="w-11/12 px-3 my-[72px] flex flex-col items-center gap-4">
      {/* 标题 */}
      <p className="absolute top-5 w-full text-center text-3xl font-bold">创建任务</p>

      <div className="w-full flex flex-col gap-4">
        <Select label="选择班级" value={selectedClassCode}
                onChange={(value) => {
                  setSelectedClassCode(value);
                }}
                options={classesOptions}
                selectClassName="pr-1.5 pl-0.5 w-fit h-[42px]" spanClassName="w-fit h-[42px] text-nowrap shrink-0"
        />
        <Select label="任务类型" value={selectedType}
                onChange={(value) => {
                  setSelectedType(value);
                }}
                options={typeOptions}
                selectClassName="pr-1.5 pl-0.5 w-fit h-[42px]" spanClassName="w-fit h-[42px] text-nowrap shrink-0"
        />

        {/* 任务标题 */}
        <p>任务标题：</p>
        <input className="w-full h-16 px-2 py-1 border-2 border-black rounded-md text-[18px]"
               placeholder="请输入任务标题"
               value={title}
               onChange={(event) => setTitle(event.target.value)}
        />
        {/* 任务内容 */}
        <p>任务内容：（当需要分段时，请使用换行符将两段落隔开。）</p>
        {/* 图片上传按钮 */}
        <button
          className="w-full py-2 px-3 my-2 bg-white rounded-lg shadow-md border-black border-2 flex items-center justify-center hover:shadow-lg text-2xl font-bold transition-transform transform hover:scale-105 active:scale-95"
          onClick={() => setIsImageUploadVisible(true)}
        >
          上传图片并识别文本
        </button>
        <textarea className="w-full h-96 px-1.5 py-1 rounded-md border-2 border-black hide-scrollbar text-[18px]"
                  placeholder="请输入文章内容"
                  value={content}
                  onChange={(event) => setContent(event.target.value)}
        />

        {/* 图片上传控件 */}
        {isImageUploadVisible && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg shadow-lg w-11/12 max-w-md">
              <p className="text-xl font-bold mb-4">上传图片</p>
              {/* 隐藏默认输入框，使用自定义按钮 */}
              <div className="relative mb-4">
                <input
                  type="file"
                  accept="image/*"
                  id="file-upload"
                  className="hidden"
                  disabled={isProcessing}
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) {
                      handleImageUpload(file);
                    }
                  }}
                />
                <label
                  htmlFor="file-upload"
                  className="w-full py-2 px-3 bg-white rounded-lg shadow-md border-black border-2 flex items-center justify-center hover:shadow-lg text-xl font-bold transition-transform transform hover:scale-105 active:scale-95 cursor-pointer"
                >
                  选择图片
                </label>
              </div>
              {isProcessing ? (
                <div className="w-full py-2 px-3 bg-gray-200 rounded-lg shadow-md border-black border-2 flex items-center justify-center">
                  <div className="animate-spin h-6 w-6 border-4 border-black border-t-transparent rounded-full mr-2"></div>
                  <span>正在处理中...</span>
                </div>
              ) : (
                <button
                  className="w-full py-2 px-3 bg-white rounded-lg shadow-md border-black border-2 flex items-center justify-center hover:shadow-lg text-xl font-bold transition-transform transform hover:scale-105 active:scale-95"
                  onClick={() => setIsImageUploadVisible(false)}
                >
                  取消
                </button>
              )}
            </div>
          </div>
        )}

        <div 
          className={`w-full py-2 px-3 my-2 bg-white rounded-lg shadow-md border-black border-2 flex items-center justify-center hover:shadow-lg text-2xl font-bold transition-transform transform ${
            isCreatingTask ? '' : 'hover:scale-105 active:scale-95'
          }`}
          onClick={() => {
            if (isCreatingTask) return;
            
            if (selectedClassCode.trim() === '') {
              toast.error('班级不能为空');
              return;
            }
            if (selectedType.trim() === '') {
              toast.error('任务类型不能为空');
              return;
            }
            if (title.trim() === '') {
              toast.error('标题不能为空');
              return;
            }
            if (content.trim() === '') {
              toast.error('任务内容不能为空');
              return;
            }

            setIsCreatingTask(true);
            const createTaskDTO = {
              classCode: selectedClassCode,
              type: selectedType,
              title: title,
              content: content
            } as CreateTaskDTO;

            teacherCreateTask(createTaskDTO)
              .then(() => {
                toast.info('创建任务成功');
                navigate(-1);
              })
              .catch((error: Error) => {
                toast.error(`创建任务失败：${error.message}`);
              })
              .finally(() => {
                setIsCreatingTask(false);
              });
          }}
        >
          {isCreatingTask ? (
            <>
              <div className="animate-spin h-6 w-6 border-4 border-black border-t-transparent rounded-full mr-2"></div>
              正在处理中...
            </>
          ) : (
            '确认'
          )}
        </div>
      </div>
    </div>
  );

}
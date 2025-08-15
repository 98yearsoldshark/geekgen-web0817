import gsap from "gsap";
import { Suspense, useEffect, useRef, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { checkLogin } from "../api/methods/auth.methods.ts";
import "../assets/css/style.css";
import ErrorBoundary from "../common/components/ErrorBoundary/ErrorBoundary";
import ModalPortal from "../common/components/ModalPortal.tsx";
import { toast } from "../common/utils/toast.util.tsx";

function App() {
  const routerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();

  // 登录校验
  useEffect(() => {
    const loginFlag = sessionStorage.getItem("login");
    if (location.pathname !== "/auth" && loginFlag === null) {
      checkLogin()
        .then(() => {
          sessionStorage.setItem("login", "true");
          toast.info("欢迎回来");
        })
        .catch(() => {
          toast.error("未登录，请先登录");
          navigate("/auth");
        });
    }
  }, [location.pathname, navigate]);

  useEffect(() => {
    // 页面切换动画
    gsap.fromTo(
      routerRef.current,
      { opacity: 0, x: "-50vw" },
      {
        opacity: 1,
        x: 0,
        duration: 0.3,
        onComplete: () => {
          (routerRef.current! as HTMLDivElement).style.transform = "";
        },
      }
    );
  });

  // 首屏通知
  const storedShowNotice = sessionStorage.getItem("app:show-notice");
  const initShowNotice = storedShowNotice
    ? (JSON.parse(storedShowNotice) as boolean)
    : true;
  const [showNotice, setShowNotice] = useState<boolean>(initShowNotice);

  return (
    <div className="w-screen h-screen flex flex-col" ref={routerRef}>
      <ErrorBoundary>
        <Suspense
          fallback={
            <div className="w-full h-full flex justify-center items-center text-4xl font-bold">
              Loading...
            </div>
          }
        >
          <ModalPortal visible={showNotice} title={"🎉欢迎来到智臻！"}>
            <div
              style={{ textIndent: "1em" }}
              className="flex flex-col gap-4 p-6"
            >
              <div className="text-gray-800 leading-relaxed">
                <p className="text-base">
                  智臻是一款智能英语学习应用，集班级管理、单词查询、文章阅读、AI对话和单词复习于一体。通过AI辅助和知识图谱，帮助用户更高效地学习英语。
                </p>

                <div className="mt-4 text-base text-gray-600">
                  <p>版本更新内容：</p>
                  <p>2025.3.27</p>
                  <ul className="list-disc list-inside">
                    <li>
                      更新文章
                      <u className="mx-0.5">
                        <b>一键复制</b>
                      </u>
                      以及班级任务创建时
                      <u className="mx-0.5">
                        <b>上传图片自动识别</b>
                      </u>
                      功能
                    </li>
                    <li>优化提交按钮的防抖</li>
                  </ul>
                </div>
              </div>

              <div className="mt-6 mb-4 flex flex-col items-center justify-between">
                <button
                  className="w-[75%] border-2 border-black rounded-md text-white bg-black"
                  onClick={() => {
                    setShowNotice(false);
                    sessionStorage.setItem(
                      "app:show-notice",
                      JSON.stringify(false)
                    );
                  }}
                >
                  关闭
                </button>
              </div>
            </div>
          </ModalPortal>
          <Outlet />
        </Suspense>
      </ErrorBoundary>
    </div>
  );
}

export default App;

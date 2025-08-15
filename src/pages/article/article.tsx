import { ArrowBack } from "@mui/icons-material";
import { useWatcher } from "alova/client";
import axios from "axios";
import copy from "copy-to-clipboard";
import { Check } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { BASE_URL, PYTHON_BASE_URL } from "../../api/constants.ts";
import {
  checkArticleKeep,
  getEssay,
  getKeepArticle,
  keepArticle,
} from "../../api/methods/article.methods";
import {
  studentFinishTask,
  studentGetTaskDetail,
  teacherGetTaskDetail,
} from "../../api/methods/class.methods.ts";
import { KeepArticleDTO, WordLevel } from "../../api/types/article.types.ts";
import { UserLevel, UserRole } from "../../api/types/auth.types.ts";
import SingleWordCard from "../../common/components/card/single-word-card";
import CollectFalse from "../../common/components/icons/collect-false.tsx";
import CollectTrue from "../../common/components/icons/collect-true.tsx";
import ScreenLoading from "../../common/components/loader/screen-loading.tsx";
import Select from "../../common/components/select.tsx";
import { toast } from "../../common/utils/toast.util.tsx";
import ArticleText from "./components/article-text.tsx";
import ModeSwitchButton from "./components/mode-switch-button.tsx";
import SelectModeWin from "./components/select-mode-win.tsx";
import Tooltip from "./components/tooltip.tsx";
import WordCardWin from "./components/word-card-win.tsx";
import useArticleState, { Position } from "./hooks/use-article-state.ts";
import { ArticleLocationState, HighlightPosition } from "./types.ts";
import getParagraphString from "./utils/get-paragraph-string.ts";
import getSentenceString from "./utils/get-sentence-string.ts";
import getLevelHighlightPositions from "./utils/getLevelHighlightPositions.ts";

export default function Article() {
  const navigate = useNavigate();

  const {
    showSwitchModeWin,
    selectMode,
    showSelected,
    selectedItem,
    unselected,
    selectedPosition,
    reverseSwitchModeWinOpen,
    changeSelectMode,
    handleWordClick,
    handleSentenceClick,
    checkSelected,
    getChatLocationState,
    getSelectedItemId,
    showWordCardWin,
    handleParagraphClick,
  } = useArticleState();

  const { type, articleId, quotePositions }: ArticleLocationState =
    useLocation().state;

  let articleKey: string = "";
  if (type === "essay") articleKey = "essay:" + articleId;
  else if (type === "task") articleKey = "task:" + articleId;
  else if (type === "keep") articleKey = "keep:" + articleId;

  // 翻译
  const savedTranslations = sessionStorage.getItem(
    `${articleKey}-translations`
  );
  const initTranslations = savedTranslations
    ? (JSON.parse(savedTranslations) as Array<string>)
    : [];
  const [translations, setTranslations] =
    useState<Array<string>>(initTranslations);

  const savedShowTranslate = sessionStorage.getItem(
    `${articleKey}-show-translate`
  );
  const initShowTranslate = savedShowTranslate
    ? (JSON.parse(savedShowTranslate) as boolean)
    : false;
  const [showTranslate, setShowTranslate] =
    useState<boolean>(initShowTranslate);

  // 高亮
  const savedHighlightPositions = sessionStorage.getItem(
    `${articleKey}-highlight-positions`
  );
  const initHighlightPositions = savedHighlightPositions
    ? (JSON.parse(savedHighlightPositions) as Array<HighlightPosition>)
    : [];
  const [highlightPositions, setHighlightPositions] = useState<
    Array<HighlightPosition>
  >(initHighlightPositions);

  const userLevel = localStorage.getItem("user:level") as UserLevel;
  const userLevelToWordLevelMap: Record<UserLevel, WordLevel> = {
    小学: "小学",
    初中: "中考",
    高中: "高考",
    四级: "四级",
    六级: "六级",
    考研: "考研",
  };
  const savedHighlightLevel = sessionStorage.getItem(
    `${articleKey}-highlight-level`
  );
  const initHighlightLevel: WordLevel = savedHighlightLevel
    ? (JSON.parse(savedHighlightLevel) as WordLevel)
    : userLevelToWordLevelMap[userLevel];
  const [highlightLevel, setHighlightLevel] =
    useState<WordLevel>(initHighlightLevel);

  const highlightLevelOptions = [
    { value: "", label: "不高亮" },
    { value: "小学", label: "小学" },
    { value: "中考", label: "中考" },
    { value: "高考", label: "高考" },
    { value: "四级", label: "四级" },
    { value: "六级", label: "六级" },
    { value: "考研", label: "考研" },
  ];

  // 音频
  const savedShowAudio = sessionStorage.getItem(`${articleKey}-show-audio`);
  const initShowAudio = savedShowAudio
    ? (JSON.parse(savedShowAudio) as boolean)
    : false;
  const [showAudio, setShowAudio] = useState<boolean>(initShowAudio);

  // 收藏
  const savedCollected = sessionStorage.getItem(`${articleKey}-collected`);
  const initCollected = savedCollected
    ? (JSON.parse(savedCollected) as boolean)
    : false;
  const [collected, setCollected] = useState<boolean>(initCollected);

  const userRole: UserRole = localStorage.getItem("user:role") as UserRole;

  // 一键复制文章
  const [copied, setCopited] = useState<boolean>(false);
  const [isFinishingTask, setIsFinishingTask] = useState<boolean>(false);

  const { data, error, loading, onSuccess } = useWatcher(
    () => {
      if (type === "keep") return getKeepArticle(articleId as string);
      else if (type === "essay") return getEssay(articleId as string);
      else {
        if (userRole === "student") {
          return studentGetTaskDetail(articleId as number);
        } else {
          return teacherGetTaskDetail(articleId as number);
        }
      }
    },
    [articleId],
    {
      immediate: true,
    }
  );

  onSuccess(({ data }) => {
    // 高亮单词
    // keep - user
    if (data.highlightPositions !== undefined) {
      const highlightPositions = data.highlightPositions as Array<Position>;
      setHighlightPositions((prevState) => [
        ...prevState,
        ...highlightPositions.map(
          (position) =>
            ({
              position,
              type: "user",
            } as HighlightPosition)
        ),
      ]);
    }
    // level
    const highlightPositions = getLevelHighlightPositions(
      highlightLevel,
      data.text
    );
    setHighlightPositions((prevState) => [...prevState, ...highlightPositions]);
    toast.info(`已为您高亮${highlightLevel}重点词汇`);
    // quote
    if (quotePositions !== undefined) {
      setHighlightPositions((prevState) => [
        ...prevState,
        ...quotePositions.map(
          (quotePosition) =>
            ({
              position: [
                quotePosition.paragraphIndex,
                quotePosition.sentenceIndex,
                quotePosition.wordIndex,
              ],
              type: "quote",
            } as HighlightPosition)
        ),
      ]);
    }
    // 检查是否收藏
    if (type === "essay" || type === "task") {
      checkArticleKeep(data.articleId).then(() => setCollected(true));
    }
  });

  const articleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // TODO setTimeout是无奈之举，因为useEffect执行时 articleRef 为 null
    setTimeout(() => {
      // 恢复
      const savedScrollY = sessionStorage.getItem(
        `article-${articleKey}-scroll-y`
      );
      if (savedScrollY !== null && articleRef.current) {
        articleRef.current.scrollTo({
          top: parseInt(savedScrollY, 10),
          //behavior: 'smooth'
        });
      }
    }, 100);
  }, [articleKey]);

  function beforeSelected(target: HTMLElement) {
    const targetY = target.getBoundingClientRect().y;
    if (targetY > 250 && articleRef.current) {
      // gsap.to(articleRef.current, { duration: 0.5, scrollTo: { y: targetY - 250 } }).then(() => {
      // });
      articleRef.current.scrollBy({
        top: targetY - 250,
        behavior: "smooth",
      });
    }
  }

  function saveScroll() {
    if (articleRef.current) {
      sessionStorage.setItem(
        `article-${articleKey}-scroll-y`,
        articleRef.current.scrollTop.toString()
      );
    }
  }

  if (error) {
    throw new Error("获取数据出错");
  }
  if (loading || data === undefined) {
    return <ScreenLoading />;
  }

  function positionEqual(position1: Position, position2: Position) {
    return (
      position1[0] === position2[0] &&
      position1[1] === position2[1] &&
      position1[2] === position2[2]
    );
  }

  function checkUserHighLight() {
    if (selectedPosition === null) return false;
    for (let i = 0; i < highlightPositions.length; i++) {
      const temp = highlightPositions[i];
      if (
        temp.type === "user" &&
        positionEqual(temp.position, selectedPosition)
      ) {
        return true;
      }
    }
    return false;
  }

  function onUserHighLight() {
    if (selectedPosition !== null) {
      if (!checkUserHighLight()) {
        // 用户高亮
        setHighlightPositions((prev) => {
          const newValue = [
            ...prev,
            { position: selectedPosition, type: "user" } as HighlightPosition,
          ];
          sessionStorage.setItem(
            `${articleKey}-highlight-positions`,
            JSON.stringify(newValue)
          );
          return newValue;
        });
      } else {
        // 取消高亮
        setHighlightPositions((prev) => {
          const newValue = prev.filter(
            (position) =>
              !(
                position.type === "user" &&
                positionEqual(position.position, selectedPosition)
              )
          );
          sessionStorage.setItem(
            `${articleKey}-highlight-positions`,
            JSON.stringify(newValue)
          );
          return newValue;
        });
      }
    }
  }

  function getHighlightClass(position: Position) {
    // 用户自己高亮
    for (let i = 0; i < highlightPositions.length; i++) {
      if (positionEqual(highlightPositions[i].position, position)) {
        if (highlightPositions[i].type === "user")
          return "bg-highlight-red text-white rounded-md";
        if (highlightPositions[i].type === "level")
          return "bg-highlight-blue text-white rounded-md";
        if (highlightPositions[i].type === "quote")
          return "bg-yellow-600 text-white rounded-md";
      }
    }
    return "";
  }

  function handleTranslate() {
    if (translations.length === 0) {
      toast.info("正在获取翻译数据，请等待");
      const paragraphs = data.text.map((paragraph) => ({
        text: paragraph
          .map((sentence) => getSentenceString(sentence))
          .join(" "),
      }));
      axios
        .get<string>("https://edge.microsoft.com/translate/auth")
        .then((response) => {
          const token = response.data;
          axios
            .post(
              "https://api.cognitive.microsofttranslator.com/translate?from=en&to=zh-Hans&api-version=3.0&includeSentenceLength=true",
              paragraphs,
              {
                headers: { Authorization: "Bearer " + token },
              }
            )
            .then((response) => {
              const translationsData = response.data.map(
                (item: { translations: Array<{ text: string }> }) =>
                  item.translations[0].text
              ) as string[];
              setTranslations(translationsData);
              sessionStorage.setItem(
                `${articleKey}-translations`,
                JSON.stringify(translationsData)
              );
              setShowTranslate(true);
              sessionStorage.setItem(
                `${articleKey}-show-translate`,
                JSON.stringify(true)
              );
            })
            .catch(() => toast.error("翻译失败，请重试"));
        })
        .catch(() => toast.error("翻译失败，请重试"));
    } else if (showTranslate) {
      sessionStorage.setItem(
        `${articleKey}-show-translate`,
        JSON.stringify(false)
      );
      setShowTranslate(false);
    } else {
      sessionStorage.setItem(
        `${articleKey}-show-translate`,
        JSON.stringify(true)
      );
      setShowTranslate(true);
    }
  }

  function handleKeep() {
    const keepData = {
      articleId: data.articleId,
      banner: data.banner || null,
      title: data.title,
      subtitle: data.subtitle || null,
      tags: data.tags,
      text: data.text,
      highlightPositions: highlightPositions
        .filter((highlightPosition) => highlightPosition.type === "user")
        .map((highlightPosition) => highlightPosition.position),
    } as KeepArticleDTO;
    keepArticle(keepData)
      .then(() => {
        toast.info(type === "keep" ? "保存成功" : "收藏成功");
        setCollected(true);
        sessionStorage.setItem(`${articleKey}-collected`, JSON.stringify(true));
      })
      .catch(() => {
        toast.error("收藏失败");
      });
  }

  const handleCopyArticle = () => {
    const articleText = data.text
      .map((paragraph) => getParagraphString(paragraph))
      .join("\n");
    copy(articleText);
    toast.info("文章已复制到剪贴板");
    setCopited(true);
    setTimeout(() => {
      setCopited(false);
    }, 1000);
  };

  return (
    <div id="article" className="overflow-y-auto relative" ref={articleRef}>
      {/* 顶部 */}
      <div
        className={`w-full  p-2 fixed z-10 bg-transparent flex gap-2 overflow-hidden pointer-events-none`}
      >
        {/* 返回按钮 */}
        <button
          title="Back"
          className="btn-scale btn-white size-12 rounded-md border-2
                                      border-black flex items-center justify-center group
                                      pointer-events-auto"
          onClick={() => {
            navigate(-1);
          }}
        >
          <div className="btn-scale-xl">
            <ArrowBack style={{ fontSize: "2.5rem" }} />
          </div>
        </button>
        {/* 占位 */}
        <div className="flex-1 text-3xl flex items-start bg-transparent pointer-events-none"></div>
        {/* 切换按钮 */}
        <ModeSwitchButton
          text={selectMode}
          onClick={() => reverseSwitchModeWinOpen()}
        />
      </div>

      {/* 翻译 */}
      <button
        className="fixed right-2 bottom-8 btn-scale btn-white size-12 rounded-md z-10
      border-2 border-black flex items-center justify-center group text-3xl pointer-events-auto"
        onClick={handleTranslate}
      >
        {showTranslate ? "隐" : "译"}
      </button>

      {/* 发音 */}
      <button
        className="fixed right-2 bottom-24 btn-scale btn-white size-12 rounded-md z-10
      border-2 border-black flex items-center justify-center group text-3xl pointer-events-auto"
        onClick={() => {
          if (showAudio) {
            setShowAudio(false);
            sessionStorage.setItem(
              `${articleKey}-show-audio`,
              JSON.stringify(false)
            );
          } else {
            setShowAudio(true);
            sessionStorage.setItem(
              `${articleKey}-show-audio`,
              JSON.stringify(true)
            );
          }
        }}
      >
        {showAudio ? "隐" : "音"}
      </button>

      {/* 收藏 */}
      <button
        className="fixed left-2 bottom-8 btn-scale btn-white size-12 rounded-md z-10
      border-2 border-black flex items-center justify-center group text-3xl pointer-events-auto"
        onClick={() => {
          handleKeep();
        }}
      >
        {type === "keep" ? (
          "存"
        ) : collected ? (
          <CollectTrue className="size-10" />
        ) : (
          <CollectFalse className="size-10" />
        )}
      </button>

      {/* AI */}
      <button
        className="fixed left-2 bottom-24 btn-scale btn-white size-12 rounded-md font-bold z-10
      border-2 border-black flex items-center justify-center group text-3xl pointer-events-auto"
        onClick={() => {
          saveScroll();
          navigate("/chat", {
            state: {
              objectsType: "文章",
              objects: [
                data.text
                  .map((paragraph) => getParagraphString(paragraph))
                  .join(" "),
              ],
            },
          });
        }}
      >
        AI
      </button>

      <div
        className={`w-full min-h-[calc(100vh-4rem)] p-8 my-10 bg-white rounded-lg shadow- flex flex-col gap-2`}
      >
        <SelectModeWin
          show={showSwitchModeWin}
          selectMode={selectMode}
          changeSelectMode={changeSelectMode}
        />

        {!data.banner && <div className={`w-full h-[10px]`} />}

        {data.banner && (
          <img
            src={`${BASE_URL}/static/banners/${data.banner}`}
            alt=""
            className="w-full h-[calc(35vw)] my-4 object-cover border-4 border-black rounded-md"
            loading="lazy"
          />
        )}

        {data.title && (
          <h2 className="text-xl font-bold font-article">{data.title}</h2>
        )}

        {data.subtitle && (
          <h2 className="text-xl font-bold mb-2 ">{data.subtitle}</h2>
        )}

        {/* tags */}
        {data.tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {data.tags.map((tag, index) => (
              <SingleWordCard key={index} word={tag} />
            ))}
          </div>
        )}

        {/* 高亮词汇选择 */}
        <Select
          label={"高亮词汇等级选择"}
          value={highlightLevel}
          onChange={(value) => {
            if (value !== "") {
              setHighlightLevel(value as WordLevel);
              const highlightPositions = getLevelHighlightPositions(
                value as WordLevel,
                data.text
              );
              setHighlightPositions((prevState) => [
                ...prevState.filter(
                  (highlightPosition) => highlightPosition.type !== "level"
                ),
                ...highlightPositions,
              ]);
              toast.info(`已为您高亮${value}重点词汇`);
            } else {
              setHighlightPositions((prevState) =>
                prevState.filter(
                  (highlightPosition) => highlightPosition.type !== "level"
                )
              );
              toast.info("已取消高亮");
            }
          }}
          options={highlightLevelOptions}
          className="mt-4 font-bold"
        />

        {/* 一键复制文章 */}
        <button
          className="w-fit mt-4 py-2 px-5 bg-white rounded-lg shadow-md border-black border-2 flex items-center justify-center hover:shadow-lg text-[16px] font-bold transition-transform transform hover:scale-105 active:scale-95"
          onClick={handleCopyArticle}
        >
          {copied ? "已复制" : "一键复制文章"}
          {copied && <Check className="size-5 ml-2" />}
        </button>

        {/* 分割虚线 */}
        {(data.banner ||
          data.title ||
          data.subtitle ||
          data.tags.length > 0) && (
          <div className="w-full -mx- mx-auto my-4 border-dashed border-black border-[1px]" />
        )}

        <div className="h-full text-justify">
          <ArticleText
            text={data.text}
            selectMode={selectMode}
            checkSelected={checkSelected}
            getHighlightClass={getHighlightClass}
            handleWordClick={handleWordClick}
            handleSentenceClick={handleSentenceClick}
            handleParagraphClick={handleParagraphClick}
            beforeSelected={beforeSelected}
            showAudio={showAudio}
            showTranslate={showTranslate}
            translations={translations}
          />

          {/* 任务完成按钮 */}
          {type === "task" && userRole === "student" && (
            <div className="w-full flex items-center justify-center mt-20">
              <button
                className={`w-[80%] h-12 rounded-md text-3xl border-black border-2 ${
                  isFinishingTask
                    ? "bg-gray-200"
                    : "text-black active:bg-black active:text-white"
                }`}
                onClick={() => {
                  if (isFinishingTask) return;

                  setIsFinishingTask(true);
                  studentFinishTask(articleId as number)
                    .then(() => {
                      toast.info("任务已完成");
                      navigate(-1);
                    })
                    .catch((error: Error) => {
                      toast.error(`任务完成失败: ${error.message}`);
                    })
                    .finally(() => {
                      setIsFinishingTask(false);
                    });
                }}
              >
                {isFinishingTask ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="animate-spin h-6 w-6 border-4 border-black border-t-transparent rounded-full"></div>
                    正在处理中...
                  </div>
                ) : (
                  "完成任务"
                )}
              </button>
            </div>
          )}

          {/* 留空 */}
          <div className={`w-1 transition-all duration-300 h-[320px]`}></div>
        </div>

        {showWordCardWin && selectedItem && (
          <WordCardWin
            word={selectedItem}
            onScroll={(event) => {
              if (event.currentTarget.scrollTop === 0) unselected();
            }}
            onClick={() => {
              if (selectedPosition !== null && !checkUserHighLight()) {
                setHighlightPositions((prev) => {
                  const newValue = [
                    ...prev,
                    {
                      position: selectedPosition,
                      type: "user",
                    } as HighlightPosition,
                  ];
                  sessionStorage.setItem(
                    `${articleKey}-highlight-positions`,
                    JSON.stringify(newValue)
                  );
                  return newValue;
                });
              }
            }}
            beforeSkip={saveScroll}
          />
        )}
      </div>

      {articleRef.current && (
        <Tooltip
          showAi={showSelected}
          showHighlight={selectMode === "词" && showSelected}
          showQuery={showWordCardWin}
          showVoice={showSelected && selectMode !== "词"}
          targetId={getSelectedItemId()}
          checkHighLight={checkUserHighLight}
          onHighlightClick={onUserHighLight}
          onAiClick={() => {
            saveScroll();
            navigate("/chat", { state: getChatLocationState(data) });
          }}
          onQueryClick={() => {
            saveScroll();
            navigate("/query", { state: { word: selectedItem } });
          }}
          onVoiceClick={() => {
            if (selectedItem) {
              const audioURL = `${PYTHON_BASE_URL}/audio?text=${encodeURIComponent(
                selectedItem
              )}`;
              new Audio(audioURL).play();
            }
          }}
        />
      )}
    </div>
  );
}

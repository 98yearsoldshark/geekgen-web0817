import { Fragment } from "react";
import { AudioPlayer } from "react-audio-play";
import { PYTHON_BASE_URL } from "../../../api/constants.ts";
import { TextUnit } from "../../../api/types/article.types.ts";
import { Position, SelectMode } from "../hooks/use-article-state.ts";
import getParagraphString from "../utils/get-paragraph-string.ts";
import { isPunct, isWord } from "../utils/text-process.util.ts";

interface ArticleTextProps {
  text: Array<Array<Array<TextUnit>>>;
  selectMode: SelectMode;
  getHighlightClass: (position: Position) => string;
  checkSelected: (position: Position) => boolean;
  handleWordClick: (unit: TextUnit, position: Position) => void;
  handleSentenceClick: (sentence: Array<TextUnit>, position: Position) => void;
  handleParagraphClick: (
    sentences: Array<Array<TextUnit>>,
    position: Position
  ) => void;
  beforeSelected: (target: HTMLElement) => void;
  showTranslate: boolean;
  showAudio: boolean;
  translations: Array<string>;
  currentReadingWordPosition?: Position | null;
}

export default function ArticleText({
  text,
  selectMode,
  getHighlightClass,
  checkSelected,
  handleWordClick,
  handleSentenceClick,
  handleParagraphClick,
  beforeSelected,
  showAudio,
  showTranslate,
  translations,
}: ArticleTextProps) {
  return (
    <>
      {text.map((paragraph, pIndex) => (
        <Fragment key={pIndex}>
          {/* 段落开头空格 */}
          <span className="inline-block w-4" key={pIndex} />
          <span
            className={`${
              selectMode === "段" && checkSelected([pIndex, -1, -1])
                ? "bg-lime-500 text-white rounded-md"
                : ""
            }`}
            onClick={(event) => {
              beforeSelected(event.target as HTMLElement);
              if (selectMode === "段")
                handleParagraphClick(paragraph, [pIndex, -1, -1]);
            }}
            id={`paragraph-${pIndex}`}
          >
            {paragraph.map((sentence, sIndex) => (
              <span
                key={sIndex}
                className={`leading-loose
                                    ${
                                      selectMode === "句" &&
                                      checkSelected([pIndex, sIndex, -1])
                                        ? "bg-lime-500 text-white rounded-md"
                                        : ""
                                    }`}
                style={{ fontSize: "16px" }}
                onClick={(event) => {
                  beforeSelected(event.target as HTMLElement);
                  if (selectMode === "句")
                    handleSentenceClick(sentence, [pIndex, sIndex, -1]);
                }}
                id={`sentence-${pIndex}-${sIndex}`}
              >
                {sentence.map((word, wIndex) => (
                  <span key={wIndex}>
                    {/* 单词间空格 */}
                    <span>
                      {isPunct(word.word) || word.word.includes("'") ? "" : " "}
                    </span>
                    <span
                      id={`word-${pIndex}-${sIndex}-${wIndex}`}
                      data-tooltip-id={
                        checkSelected([pIndex, sIndex, wIndex])
                          ? "highlight-word"
                          : ""
                      }
                      className={`w-fit ${
                        isPunct(word.word) || word.word.includes("'")
                          ? ""
                          : "px-0.5"
                      } py-1 font-article
                                          ${
                                            selectMode === "词" &&
                                            checkSelected([
                                              pIndex,
                                              sIndex,
                                              wIndex,
                                            ])
                                              ? "bg-lime-500 text-white rounded-md"
                                              : ""
                                          }
                                          ${getHighlightClass([
                                            pIndex,
                                            sIndex,
                                            wIndex,
                                          ])}`}
                      onClick={(event) => {
                        beforeSelected(event.target as HTMLElement);
                        if (selectMode === "词" && isWord(word.word))
                          handleWordClick(word, [pIndex, sIndex, wIndex]);
                      }}
                    >
                      {word.word !== "``" && word.word !== "''"
                        ? word.word
                        : '"'}
                    </span>
                  </span>
                ))}
              </span>
            ))}
          </span>
          {/* 段落间间隔 */}
          <div className="w-full h-[10px]" />

          {showAudio && (
            <>
              {/* {getParagraphAudioUrls(paragraph).map((item, index) => (
                <div className="w-full flex flex-row my-2" key={index}>
                  {
                    <span className="flex justify-center items-center text-[16px] w-24 h-[45px] border-y-2 border-l-2 border-black rounded-l-md">
                      {item.from !== item.to
                        ? `第${item.from + 1}-${item.to + 1}句`
                        : `第${item.from + 1}句`}
                    </span>
                  }
                  <AudioPlayer
                    src={item.url}
                    style={{
                      width: "100%",
                      height: "45px",
                      borderWidth: "2px",
                      borderColor: "black",
                      borderTopLeftRadius: "0px",
                      borderBottomLeftRadius: "0px",
                      borderTopRightRadius: "6px",
                      borderBottomRightRadius: "6px",
                    }}
                  />
                </div>
              ))} */}
              <div className="w-full flex flex-row my-2">
                {
                  <span className="flex justify-center items-center text-[16px] w-24 h-[45px] border-y-2 border-l-2 border-black rounded-l-md">
                    第{pIndex + 1}段
                  </span>
                }
                <AudioPlayer
                  src={`${PYTHON_BASE_URL}/audio?text=${encodeURIComponent(
                    getParagraphString(paragraph)
                  )}`}
                  style={{
                    width: "100%",
                    height: "45px",
                    borderWidth: "2px",
                    borderColor: "black",
                    borderTopLeftRadius: "0px",
                    borderBottomLeftRadius: "0px",
                    borderTopRightRadius: "6px",
                    borderBottomRightRadius: "6px",
                  }}
                />
              </div>
              <div className="w-full h-3" />
            </>
          )}

          {showTranslate && translations.length === text.length && (
            <>
              <span className="inline-block w-4" />
              <span className="leading-loose">{translations[pIndex]}</span>
              <div className="w-full h-3" />
            </>
          )}
        </Fragment>
      ))}
    </>
  );
}

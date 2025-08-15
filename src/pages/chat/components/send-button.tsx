import {Menu, Send, StopCircle} from "@mui/icons-material";
import {ChatStatus} from "../types.ts";

interface SendButtonProps {
  chatStatus: ChatStatus;
  onClick: () => void;
}

export default function SendButton ({ chatStatus, onClick }: SendButtonProps) {

  const iconMap = {
    'empty': <Menu style={{fontSize: "2.5rem"}}/>,
    'inputting': <Send style={{fontSize: "2.5rem"}}/>,
    'generating': <StopCircle style={{fontSize: "2.5rem"}}/>,
    'loading': (
      <div className="flex items-center justify-center w-full h-full">
        <svg className="animate-spin h-8 w-8 text-black" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      </div>
    )
  };

  console.log(chatStatus);

  return (
    <button className="btn-scale-xl btn-common-hover size-12 rounded-md border-2 border-black"
            onClick={onClick}>
      {iconMap[chatStatus]}
    </button>
  );
}
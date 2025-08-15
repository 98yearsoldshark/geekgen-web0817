import {ReactNode} from "react";

interface ModalPortalProps {
  visible: boolean;
  title: string;
  children: ReactNode;
}

function ModalPortal ({visible, title, children}: ModalPortalProps) {
  return (
    <div
      className="modelportal-overlay z-50 justify-between items-center"
      style={{
        display: visible ? "flex" : "none",
        visibility: visible ? "visible" : "hidden",
        position: "fixed",
        top: 0, right: 0, bottom: 0, left: 0,
        background: "rgba(0, 0, 0, 0.3)",
        backdropFilter: "blur(5px)"
      }}
    >
      <div
        className="modelportal-container"
        style={{
          margin: "auto auto", width: "80%",
          //minHeight: "400px",
          background: "#fff",
          borderWidth: "1px",
          borderRadius: "16px",
          borderColor: "#e0e0e0",
          boxShadow: "0 8px 30px rgba(0, 0, 0, 0.15)",
          padding: "20px"
        }}
      >
        <div
          className="modelportal-header flex justify-between p-4 text-2xl"
          style={{
            borderBottom: "2px solid #d3d3d3"
          }}
        >
          {title}
        </div>
        <div className="modelportal-content">
          {children}
        </div>
      </div>
    </div>
  );
}

export default ModalPortal;
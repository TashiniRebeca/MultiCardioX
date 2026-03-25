import React from "react";
import { CheckCircle, AlertCircle, Info, AlertTriangle, X } from "lucide-react";
import type { ToastType } from "../context/ToastContext";

// Represents the properties of a Toast component.
interface ToastProps {
  id: string;
  message: string;
  type: ToastType;
  title?: string;
  onClose: (id: string) => void;
}

/**
 * Functional component for displaying toast notifications with different styles based on the type.
 */
const Toast: React.FC<ToastProps> = ({ id, message, type, title, onClose }) => {
  const getStyles = () => {
    switch (type) {
      case "success":
        return {
          bg: "bg-green-50",
          border: "border-green-500",
          text: "text-green-800",
          icon: <CheckCircle className="text-green-500" size={20} />,
          title: "Success",
        };
      case "error":
        return {
          bg: "bg-red-50",
          border: "border-red-500",
          text: "text-red-800",
          icon: <AlertCircle className="text-red-500" size={20} />,
          title: "Error",
        };
      case "warning":
        return {
          bg: "bg-yellow-50",
          border: "border-yellow-500",
          text: "text-yellow-800",
          icon: <AlertTriangle className="text-yellow-500" size={20} />,
          title: "Warning",
        };
      case "info":
        return {
          bg: "bg-blue-50",
          border: "border-blue-500",
          text: "text-blue-800",
          icon: <Info className="text-blue-500" size={20} />,
          title: "Info",
        };
    }
  };

  const styles = getStyles();

  return (
    <div
      className={`
        flex items-start gap-3 p-4 pr-10 rounded-xl shadow-lg border-l-4 mb-3 
        animate-slide-in-right max-w-sm w-full relative group transition-all
        ${styles.bg} ${styles.border} ${styles.text}
      `}
      role="alert"
    >
      <div className="mt-0.5">{styles.icon}</div>
      <div className="flex-1">
        <p className="font-bold text-sm leading-tight mb-1">
          {title || styles.title}
        </p>
        <p className="text-xs opacity-90 leading-relaxed font-medium">
          {message}
        </p>
      </div>
      <button
        onClick={() => onClose(id)}
        className="absolute right-3 top-3 p-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/5"
      >
        <X size={14} />
      </button>

      {/* Timer Bar */}
      <div className="absolute bottom-0 left-0 h-1 bg-black/5 w-full">
        <div
          className="h-full bg-current opacity-20 animate-timer-shrink"
          style={{ animationDuration: "5000ms" }}
        />
      </div>
    </div>
  );
};

export default Toast;

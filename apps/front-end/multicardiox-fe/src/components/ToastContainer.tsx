import React from "react";
import { useToast } from "../context/ToastContext";
import Toast from "./Toast";

/**
 * Functional component that renders a toast container to display toast messages.
 */
const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useToast();

  return (
    <div className="fixed top-5 right-5 z-[9999] flex flex-col items-end w-full max-w-[400px] pointer-events-none">
      <div className="pointer-events-auto">
        {toasts.map((toast) => (
          <Toast
            key={toast.id}
            id={toast.id}
            message={toast.message}
            type={toast.type}
            title={toast.title}
            onClose={removeToast}
          />
        ))}
      </div>
    </div>
  );
};

export default ToastContainer;

import toast from "react-hot-toast";
import { ToastMessage } from "@/components/toastMessage/ToastMessage";

interface ApiToastPayload {
  success?: boolean;
  message?: string;
}

const isValidMessage = (message?: string): message is string =>
  typeof message === "string" && message.trim().length > 2;

export const showApiToast = (payload?: ApiToastPayload, fallback?: string) => {
  const message = payload?.message?.trim() || fallback;
  if (!isValidMessage(message)) return;

  const success = payload?.success === true;
  const id = `${success ? "success" : "error"}-${message}`;

  toast.custom(
    (t) => (
      <ToastMessage
        success={success}
        message={message}
        visible={t.visible}
      />
    ),
    {
      id,
      duration: 3500,
      position: "top-right",
    },
  );
};

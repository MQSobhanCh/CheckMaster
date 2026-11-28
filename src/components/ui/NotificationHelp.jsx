import { BellOff } from "lucide-react";

import { enableNotificationsInteractive } from "../../services/notificationService";
import useSettingsStore from "../../store/settingsStore";
import useUIStore from "../../store/uiStore";

export default function NotificationHelp() {
  const open = useUIStore((state) => state.notificationHelpOpen);
  const setOpen = useUIStore((state) => state.setNotificationHelpOpen);
  const showToast = useUIStore((state) => state.showToast);
  const setNotifications = useSettingsStore((state) => state.setNotifications);

  if (!open) return null;

  const handleRetry = async () => {
    const result = await enableNotificationsInteractive();

    if (result === "granted") {
      setNotifications(true);
      setOpen(false);
      showToast("یادآورها فعال شد.", "success");
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[9998] flex items-end justify-center bg-black/60 px-4 pb-6 backdrop-blur-sm sm:items-center"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-sm rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-2xl dark:border-slate-800 dark:bg-slate-900"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-500">
          <BellOff size={26} />
        </div>

        <h2 className="mt-4 text-lg font-black text-slate-900 dark:text-white">
          اجازه‌ی اعلان داده نشده
        </h2>

        <p className="mt-2 text-sm leading-7 text-slate-500 dark:text-slate-400">
          برای دریافت یادآور سررسید، اعلان باید روشن باشد. اندروید دیگر این سؤال
          را نشان نمی‌دهد، پس خودت روشنش کن:
        </p>

        <ol className="mt-3 space-y-1 rounded-2xl bg-slate-100 p-4 text-right text-sm font-semibold leading-7 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
          <li>۱. تنظیمات گوشی را باز کن</li>
          <li>۲. برنامه‌ها ← CheckMaster ← اعلان‌ها</li>
          <li>۳. اعلان را روشن کن و به برنامه برگرد</li>
        </ol>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-2xl bg-slate-100 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            باشه
          </button>

          <button
            type="button"
            onClick={handleRetry}
            className="rounded-2xl bg-green-600 py-3 text-sm font-black text-white transition hover:bg-green-500 active:scale-95"
          >
            تلاش دوباره
          </button>
        </div>
      </div>
    </div>
  );
}

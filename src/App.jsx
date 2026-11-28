import { useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import AppRouter from "./routes/AppRouter";
import BottomNav from "./components/layout/BottomNav";
import ConfirmDialog from "./components/ui/ConfirmDialog";
import NotificationHelp from "./components/ui/NotificationHelp";
import Toast from "./components/ui/Toast";
import useAndroidBackButton from "./hooks/useAndroidBackButton";
import {
  askPermissionOnEntry,
  cancelAllReminders,
  getNotificationPermission,
  refreshOverdueSummary,
  registerNotificationTapHandler,
  syncAllReminders,
} from "./services/notificationService";
import useUIStore from "./store/uiStore";
import useChequeStore from "./store/chequeStore";
import useInstallmentStore from "./store/installmentStore";
import useSettingsStore from "./store/settingsStore";

const NAV_PATHS = [
  "/dashboard",
  "/cheques",
  "/installments",
  "/installments-dashboard",
  "/reports",
  "/settings",
];

function App() {
  useAndroidBackButton();

  const navigate = useNavigate();
  const location = useLocation();

  const darkMode = useSettingsStore((state) => state.darkMode);
  const notifications = useSettingsStore((state) => state.notifications);
  const reminderDays = useSettingsStore((state) => state.reminderDays);
  const reminderHour = useSettingsStore((state) => state.reminderHour);

  const cheques = useChequeStore((state) => state.cheques);
  const installments = useInstallmentStore((state) => state.installments);

  const askedRef = useRef(false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  // When the user enters the app (after the splash screen) ask for the
  // notification permission, like any other app does.
  useEffect(() => {
    if (location.pathname === "/" || askedRef.current) return;

    askedRef.current = true;

    askPermissionOnEntry()
      .then((result) => {
        const showToast = useUIStore.getState().showToast;

        if (result === "granted") {
          syncAllReminders(
            useChequeStore.getState().cheques,
            useInstallmentStore.getState().installments,
          ).catch(() => {});

          showToast("یادآور سررسید فعال شد.", "success");
        } else if (result === "blocked") {
          showToast(
            "اعلان‌ها خاموش است. از تنظیمات برنامه می‌توانی روشنشان کنی.",
            "warning",
          );
        }
      })
      .catch(() => {});
  }, [location.pathname]);

  // When the user comes back from the phone's settings, pick up the new
  // permission state.
  useEffect(() => {
    const onVisible = async () => {
      if (document.visibilityState !== "visible") return;

      const { notifications, setNotifications } = useSettingsStore.getState();

      if (!notifications) return;

      try {
        const permission = await getNotificationPermission();

        if (permission === "granted") {
          syncAllReminders(
            useChequeStore.getState().cheques,
            useInstallmentStore.getState().installments,
          ).catch(() => {});
        } else if (permission === "denied") {
          setNotifications(false);
        }
      } catch {
        // permission state is not available
      }
    };

    document.addEventListener("visibilitychange", onVisible);

    return () => document.removeEventListener("visibilitychange", onVisible);
  }, []);

  // Re-sync reminders when the app starts and whenever a reminder setting
  // changes. This never shows a permission prompt by itself.
  useEffect(() => {
    if (!notifications) {
      cancelAllReminders().catch(() => {});
      return;
    }

    syncAllReminders(
      useChequeStore.getState().cheques,
      useInstallmentStore.getState().installments,
    ).catch(() => {});
  }, [notifications, reminderDays, reminderHour]);

  // Keep the daily "overdue" reminder in line with the data.
  useEffect(() => {
    const timer = setTimeout(() => {
      refreshOverdueSummary(cheques, installments).catch(() => {});
    }, 1000);

    return () => clearTimeout(timer);
  }, [cheques, installments]);

  useEffect(() => {
    let remove = () => {};
    let cancelled = false;

    registerNotificationTapHandler(navigate)
      .then((fn) => {
        if (cancelled) fn();
        else remove = fn;
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      remove();
    };
  }, [navigate]);

  const showNav = NAV_PATHS.includes(location.pathname);

  return (
    <>
      <AppRouter />

      {showNav && <BottomNav />}

      <Toast />
      <ConfirmDialog />
      <NotificationHelp />
    </>
  );
}

export default App;

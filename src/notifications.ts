const NOTIF_TIME_KEY = "notifTime"; // "HH:MM"
const LAST_NOTIF_DATE_KEY = "lastNotifDate"; // "YYYY-MM-DD"

export function getNotifTime(): string {
  return localStorage.getItem(NOTIF_TIME_KEY) ?? "21:00";
}

export function setNotifTime(time: string): void {
  localStorage.setItem(NOTIF_TIME_KEY, time);
}

export async function requestPermission(): Promise<NotificationPermission> {
  if (!("Notification" in window)) return "denied";
  if (Notification.permission === "granted") return "granted";
  return await Notification.requestPermission();
}

/**
 * Schedule the daily notification via setTimeout.
 * This works while the browser tab/PWA window is open.
 * If the app is closed, the timer is lost — this is a browser limitation
 * without a server-side push service.
 */
export function scheduleNotification(timeStr: string): void {
  if (!("Notification" in window) || Notification.permission !== "granted") return;

  const [hStr, mStr] = timeStr.split(":");
  const h = parseInt(hStr, 10);
  const m = parseInt(mStr, 10);

  const now = new Date();
  const target = new Date();
  target.setHours(h, m, 0, 0);
  if (target <= now) {
    target.setDate(target.getDate() + 1);
  }

  const msUntil = target.getTime() - now.getTime();

  // Clear previous timers
  const prevTimerId = (window as unknown as Record<string, number>).__notifTimerId;
  if (prevTimerId) clearTimeout(prevTimerId);
  const prevIntervalId = (window as unknown as Record<string, number>).__notifIntervalId;
  if (prevIntervalId) clearInterval(prevIntervalId);

  const timerId = window.setTimeout(() => {
    fireNotification();
    // Repeat every 24h
    const intervalId = window.setInterval(fireNotification, 24 * 60 * 60 * 1000);
    (window as unknown as Record<string, number>).__notifIntervalId = intervalId;
  }, msUntil);

  (window as unknown as Record<string, number>).__notifTimerId = timerId;
}

/**
 * Check on app open: if today's notification time has already passed
 * and we haven't shown a notification today, fire one immediately.
 * This catches the case where the user opens the app after the scheduled time.
 */
export function checkMissedNotification(): void {
  if (!("Notification" in window) || Notification.permission !== "granted") return;

  const timeStr = getNotifTime();
  const [hStr, mStr] = timeStr.split(":");
  const h = parseInt(hStr, 10);
  const m = parseInt(mStr, 10);

  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const lastNotifDate = localStorage.getItem(LAST_NOTIF_DATE_KEY);

  // If we already notified today, skip
  if (lastNotifDate === todayStr) return;

  // If today's scheduled time has passed, fire now
  const scheduledTime = new Date();
  scheduledTime.setHours(h, m, 0, 0);
  if (now >= scheduledTime) {
    fireNotification();
  }
}

export async function sendTestNotification(): Promise<void> {
  if (!("Notification" in window)) {
    alert("이 브라우저는 알림을 지원하지 않습니다.");
    return;
  }
  if (Notification.permission !== "granted") {
    alert("알림 권한이 없습니다. 먼저 권한을 허용해주세요.");
    return;
  }
  fireNotification();
}

function getTodayStr(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function fireNotification(): void {
  localStorage.setItem(LAST_NOTIF_DATE_KEY, getTodayStr());

  if ("serviceWorker" in navigator && navigator.serviceWorker.controller) {
    navigator.serviceWorker.controller.postMessage({
      type: "SHOW_NOTIFICATION",
      title: "운동할 시간이에요! 💪",
      body: "오늘의 운동을 기록해보세요.",
      url: "/log",
    });
  } else if (Notification.permission === "granted") {
    const n = new Notification("운동할 시간이에요! 💪", {
      body: "오늘의 운동을 기록해보세요.",
      icon: "/icons/icon-192.png",
    });
    n.onclick = () => {
      window.focus();
      window.location.hash = "/log";
    };
  }
}

export function isIosPwa(): boolean {
  const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const isStandalone =
    "standalone" in navigator &&
    (navigator as unknown as { standalone: boolean }).standalone;
  return isIos && !!isStandalone;
}

export function isIos(): boolean {
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
}

import { useState } from "react";
import {
  getNotifTime,
  setNotifTime,
  requestPermission,
  scheduleNotification,
  sendTestNotification,
  isIos,
  isIosPwa,
} from "../notifications";
import { clearAllSessions } from "../storage";

export default function Settings() {
  const [time, setTime] = useState(getNotifTime());
  const [permission, setPermission] = useState<NotificationPermission>(
    "Notification" in window ? Notification.permission : "denied"
  );
  const [saved, setSaved] = useState(false);
  const [testSent, setTestSent] = useState(false);

  const handleSaveTime = () => {
    setNotifTime(time);
    scheduleNotification(time);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleRequestPermission = async () => {
    const p = await requestPermission();
    setPermission(p);
    if (p === "granted") scheduleNotification(time);
  };

  const handleTestNotif = async () => {
    await sendTestNotification();
    setTestSent(true);
    setTimeout(() => setTestSent(false), 3000);
  };

  const handleClearData = () => {
    if (window.confirm("모든 운동 기록을 삭제할까요? 복구할 수 없습니다.")) {
      clearAllSessions();
      alert("데이터가 초기화되었습니다.");
    }
  };

  const iosPwaNotSupported = isIos() && !isIosPwa();

  return (
    <div className="pb-24 px-4 pt-6">
      <h1 className="text-xl font-bold text-white mb-5">설정</h1>

      {/* Notification time */}
      <div className="bg-[#1a1a1a] rounded-2xl p-4 mb-4">
        <h2 className="text-sm font-semibold text-white mb-3">운동 알림</h2>

        <label className="text-xs text-gray-400 mb-1 block">매일 알림 시각</label>
        <div className="flex gap-2 mb-3">
          <input
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="flex-1 bg-[#111] border border-[#333] text-white rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#22c55e]"
          />
          <button
            onClick={handleSaveTime}
            className="px-4 py-2 bg-[#22c55e] text-black rounded-xl text-sm font-medium hover:bg-[#16a34a] transition-colors"
          >
            {saved ? "저장됨 ✓" : "저장"}
          </button>
        </div>

        {permission !== "granted" && (
          <button
            onClick={handleRequestPermission}
            className="w-full py-2 rounded-xl bg-[#2a2a2a] text-white text-sm hover:bg-[#333] transition-colors mb-2"
          >
            🔔 알림 권한 허용하기
          </button>
        )}

        {permission === "granted" && (
          <>
            <p className="text-xs text-[#22c55e] mb-2">✓ 알림이 허용되어 있습니다</p>
            <button
              onClick={handleTestNotif}
              className="w-full py-2 rounded-xl bg-[#2a2a2a] text-gray-300 text-sm hover:bg-[#333] transition-colors"
            >
              {testSent ? "✓ 테스트 알림 전송됨!" : "🔔 테스트 알림 보내기"}
            </button>
          </>
        )}

        {permission === "denied" && (
          <p className="text-xs text-red-400 mt-1">
            알림이 차단되어 있습니다. 브라우저/기기 설정에서 권한을 허용해주세요.
          </p>
        )}

        {iosPwaNotSupported && (
          <div className="mt-3 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-xl">
            <p className="text-xs text-yellow-300 font-medium mb-1">📱 iOS 알림 안내</p>
            <p className="text-xs text-yellow-200/70">
              iOS에서 푸시 알림을 받으려면 Safari에서 홈 화면에 추가한 뒤 앱으로 열어야 합니다
              (iOS 16.4 이상 필요).
            </p>
          </div>
        )}

        <div className="mt-3 p-3 bg-[#111] rounded-xl">
          <p className="text-xs text-gray-500 leading-relaxed">
            💡 <strong className="text-gray-400">알림 작동 원리:</strong> 앱이 열려 있는 동안
            설정된 시각에 알림이 발송됩니다. 앱을 닫으면 타이머가 초기화되므로, 알림을 받으려면
            앱을 홈 화면에 추가해 백그라운드에서 유지하거나, 앱을 열 때 예약 시간이 지났다면
            즉시 알림이 발송됩니다.
          </p>
        </div>
      </div>

      {/* PWA install guide */}
      <div className="bg-[#1a1a1a] rounded-2xl p-4 mb-4">
        <h2 className="text-sm font-semibold text-white mb-3">홈 화면에 추가 (PWA)</h2>
        <div className="space-y-3">
          <div>
            <p className="text-xs text-[#22c55e] font-medium mb-1">iOS (Safari)</p>
            <ol className="text-xs text-gray-400 space-y-1">
              <li>1. Safari에서 이 페이지 열기</li>
              <li>2. 하단 공유 버튼 [↑] 탭</li>
              <li>3. "홈 화면에 추가" 선택</li>
              <li>4. 앱 이름 확인 후 "추가" 탭</li>
            </ol>
          </div>
          <div>
            <p className="text-xs text-[#3b82f6] font-medium mb-1">Android (Chrome)</p>
            <ol className="text-xs text-gray-400 space-y-1">
              <li>1. Chrome 주소창 오른쪽 메뉴(⋮) 탭</li>
              <li>2. "앱 설치" 또는 "홈 화면에 추가" 선택</li>
            </ol>
          </div>
        </div>
        <p className="text-xs text-gray-600 mt-2">
          * iOS 16.4 이상에서 홈화면 앱으로 실행 시 알림 지원
        </p>
      </div>

      {/* Data reset */}
      <div className="bg-[#1a1a1a] rounded-2xl p-4">
        <h2 className="text-sm font-semibold text-white mb-3">데이터 관리</h2>
        <button
          onClick={handleClearData}
          className="w-full py-3 rounded-xl bg-red-900/30 border border-red-800/50 text-red-400 text-sm font-medium hover:bg-red-900/50 transition-colors"
        >
          모든 기록 초기화
        </button>
      </div>
    </div>
  );
}

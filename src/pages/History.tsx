import { useState } from "react";
import { format, parseISO } from "date-fns";
import { ko } from "date-fns/locale/ko";
import { getSessions, deleteSession } from "../storage";
import { WorkoutSession, BODYWEIGHT_EXERCISES } from "../types";
import { useNavigate } from "react-router-dom";

function sessionVolume(s: WorkoutSession): number {
  return s.exercises.reduce((sum, e) => sum + e.totalVolume, 0);
}

function formatDate(dateStr: string): string {
  try {
    return format(parseISO(dateStr), "yyyy년 M월 d일 (EEE)", { locale: ko });
  } catch {
    return dateStr;
  }
}

export default function History() {
  const navigate = useNavigate();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [sessions, setSessions] = useState(() =>
    getSessions().sort((a, b) => b.date.localeCompare(a.date))
  );

  const toggle = (id: string) =>
    setExpandedId((prev) => (prev === id ? null : id));

  const handleDelete = (id: string) => {
    if (!window.confirm("이 기록을 삭제할까요?")) return;
    deleteSession(id);
    setSessions((prev) => prev.filter((s) => s.id !== id));
  };

  const handleEdit = (session: WorkoutSession) => {
    navigate(`/log?date=${session.date}`);
  };

  if (sessions.length === 0) {
    return (
      <div className="pb-24 px-4 pt-6">
        <h1 className="text-xl font-bold text-white mb-5">지난 기록</h1>
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <p className="text-4xl mb-4">📋</p>
          <p className="text-gray-400 text-sm">아직 기록이 없습니다.</p>
          <p className="text-gray-600 text-xs mt-1">운동을 기록하면 여기서 열람할 수 있어요.</p>
          <button
            onClick={() => navigate("/log")}
            className="mt-6 px-6 py-3 bg-[#22c55e] text-black rounded-xl text-sm font-bold"
          >
            첫 기록 남기기
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-24 px-4 pt-6">
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-xl font-bold text-white">지난 기록</h1>
        <span className="text-xs text-gray-500">총 {sessions.filter((s) => s.didWorkout).length}회 운동</span>
      </div>

      <div className="space-y-3">
        {sessions.map((session) => {
          const isOpen = expandedId === session.id;
          const vol = sessionVolume(session);

          return (
            <div
              key={session.id}
              className="bg-[#1a1a1a] rounded-2xl overflow-hidden"
            >
              {/* Summary row */}
              <button
                onClick={() => toggle(session.id)}
                className="w-full px-4 py-3 flex items-center justify-between text-left"
              >
                <div className="flex items-center gap-3">
                  <div className="text-center">
                    <p className="text-xs text-gray-500 leading-none mb-0.5">
                      {format(parseISO(session.date), "M월")}
                    </p>
                    <p className="text-xl font-bold text-white leading-none">
                      {format(parseISO(session.date), "d")}
                    </p>
                    <p className="text-xs text-gray-500 leading-none mt-0.5">
                      {format(parseISO(session.date), "EEE", { locale: ko })}
                    </p>
                  </div>
                  <div className="w-px h-10 bg-[#2a2a2a]" />
                  <div>
                    {session.didWorkout ? (
                      <>
                        <p className="text-sm font-medium text-white">
                          {session.exercises.map((e) => e.name).join(" · ")}
                        </p>
                        <p className="text-xs text-[#22c55e] mt-0.5">
                          총 볼륨 {vol.toLocaleString()} kg
                          <span className="text-gray-500 ml-2">
                            {session.exercises.length}종목
                          </span>
                        </p>
                      </>
                    ) : (
                      <p className="text-sm text-gray-500">휴식일</p>
                    )}
                    {session.note && (
                      <p className="text-xs text-gray-600 mt-0.5 truncate max-w-[180px]">
                        "{session.note}"
                      </p>
                    )}
                  </div>
                </div>
                <span className="text-gray-500 text-sm">{isOpen ? "▲" : "▼"}</span>
              </button>

              {/* Expanded detail */}
              {isOpen && (
                <div className="border-t border-[#2a2a2a] px-4 pb-4 pt-3">
                  <p className="text-xs text-gray-400 font-medium mb-3">
                    {formatDate(session.date)} 상세 기록
                  </p>

                  {session.didWorkout && session.exercises.length > 0 ? (
                    <div className="space-y-3">
                      {session.exercises.map((ex) => {
                        const isBodyweight = BODYWEIGHT_EXERCISES.includes(ex.name);
                        return (
                          <div key={ex.name} className="bg-[#222] rounded-xl p-3">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-sm font-semibold text-white">{ex.name}</span>
                              <span className="text-xs text-[#22c55e]">
                                볼륨 {ex.totalVolume.toLocaleString()} kg
                              </span>
                            </div>
                            <div className="space-y-1.5">
                              <div className="flex text-xs text-gray-500 px-1 gap-2">
                                <span className="w-8 text-center">세트</span>
                                {!isBodyweight && (
                                  <span className="flex-1 text-center">무게 (kg)</span>
                                )}
                                <span className="flex-1 text-center">횟수</span>
                                {!isBodyweight && (
                                  <span className="flex-1 text-center">볼륨</span>
                                )}
                              </div>
                              {ex.sets.map((set, i) => (
                                <div key={i} className="flex items-center gap-2 text-sm">
                                  <span className="w-8 text-center text-xs text-gray-500">
                                    {i + 1}
                                  </span>
                                  {!isBodyweight && (
                                    <span className="flex-1 text-center text-white">
                                      {set.weight > 0 ? `${set.weight}` : "-"}
                                    </span>
                                  )}
                                  <span className="flex-1 text-center text-white">
                                    {set.reps}회
                                  </span>
                                  {!isBodyweight && (
                                    <span className="flex-1 text-center text-gray-400 text-xs">
                                      {(set.weight * set.reps).toLocaleString()}
                                    </span>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-sm text-center py-3">
                      {session.didWorkout ? "운동 종목이 없습니다." : "휴식일로 기록되었습니다."}
                    </p>
                  )}

                  {session.note && (
                    <div className="mt-3 bg-[#222] rounded-xl p-3">
                      <p className="text-xs text-gray-400 mb-1">메모</p>
                      <p className="text-sm text-white">{session.note}</p>
                    </div>
                  )}

                  <div className="flex gap-2 mt-3">
                    <button
                      onClick={() => handleEdit(session)}
                      className="flex-1 py-2 rounded-xl bg-[#2a2a2a] text-gray-300 text-xs font-medium hover:bg-[#333] transition-colors"
                    >
                      수정하기
                    </button>
                    <button
                      onClick={() => handleDelete(session.id)}
                      className="flex-1 py-2 rounded-xl bg-red-900/20 text-red-400 text-xs font-medium hover:bg-red-900/40 border border-red-900/30 transition-colors"
                    >
                      삭제하기
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

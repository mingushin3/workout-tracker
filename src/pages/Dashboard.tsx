import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { format, differenceInCalendarDays } from "date-fns";
import { ko } from "date-fns/locale/ko";
import { getSessions } from "../storage";
import { EXERCISE_NAMES, BODYWEIGHT_EXERCISES, ExerciseName, WorkoutSession } from "../types";
import HeatMap from "../components/HeatMap";
import VolumeChart from "../components/VolumeChart";

const COLORS: Record<ExerciseName, string> = {
  스쿼트: "#22c55e",
  턱걸이: "#3b82f6",
  데드리프트: "#f59e0b",
  벤치프레스: "#ec4899",
  인클라인벤치프레스: "#a78bfa",
  딥스: "#f97316",
  밀리터리프레스: "#06b6d4",
  사이드레터럴레이즈: "#84cc16",
  AB슬라이드: "#e11d48",
};

interface GoalItem {
  name: ExerciseName;
  neglectDays: number; // days since last session; 9999 = never
  lastDate?: string;
  hasData: boolean;
  sessionCount: number;
  avgMaxWeight: number;
  avgMaxReps: number;
  isBodyweight: boolean;
}

function computeGoals(sessions: WorkoutSession[]): GoalItem[] {
  const today = new Date();
  const sorted = [...sessions]
    .filter((s) => s.didWorkout)
    .sort((a, b) => a.date.localeCompare(b.date));

  const items: GoalItem[] = EXERCISE_NAMES.map((name) => {
    const withEx = sorted.filter((s) => s.exercises.some((e) => e.name === name));

    if (withEx.length === 0) {
      return {
        name,
        neglectDays: 9999,
        hasData: false,
        sessionCount: 0,
        avgMaxWeight: 0,
        avgMaxReps: 0,
        isBodyweight: BODYWEIGHT_EXERCISES.includes(name),
      };
    }

    const lastSession = withEx[withEx.length - 1];
    const neglectDays = differenceInCalendarDays(today, new Date(lastSession.date));

    const recent3 = withEx.slice(-3);
    const maxWeights = recent3.map((s) => {
      const ex = s.exercises.find((e) => e.name === name)!;
      return ex.sets.length > 0 ? Math.max(...ex.sets.map((set) => set.weight)) : 0;
    });
    const maxRepsList = recent3.map((s) => {
      const ex = s.exercises.find((e) => e.name === name)!;
      return ex.sets.length > 0 ? Math.max(...ex.sets.map((set) => set.reps)) : 0;
    });

    const avgMaxWeight = maxWeights.reduce((a, b) => a + b, 0) / maxWeights.length;
    const avgMaxReps = maxRepsList.reduce((a, b) => a + b, 0) / maxRepsList.length;
    const isBodyweight = BODYWEIGHT_EXERCISES.includes(name) || avgMaxWeight === 0;

    return {
      name,
      neglectDays,
      lastDate: lastSession.date,
      hasData: true,
      sessionCount: recent3.length,
      avgMaxWeight,
      avgMaxReps,
      isBodyweight,
    };
  });

  // Sort: most neglected (highest neglectDays) first
  return items.sort((a, b) => b.neglectDays - a.neglectDays);
}

function neglectLabel(days: number): { text: string; color: string } {
  if (days >= 9999) return { text: "미기록", color: "#ef4444" };
  if (days === 0) return { text: "오늘 완료", color: "#22c55e" };
  if (days === 1) return { text: "어제", color: "#84cc16" };
  if (days <= 3) return { text: `${days}일 전`, color: "#eab308" };
  if (days <= 7) return { text: `${days}일 전`, color: "#f97316" };
  return { text: `${days}일 전`, color: "#ef4444" };
}

export default function Dashboard() {
  const navigate = useNavigate();
  const sessions = getSessions();
  const today = format(new Date(), "yyyy-MM-dd");
  const todaySession = sessions.find((s) => s.date === today);

  const [showAll, setShowAll] = useState(false);

  const goals = useMemo(() => computeGoals(sessions), [sessions]);
  const displayGoals = showAll ? goals : goals.slice(0, 6);

  return (
    <div className="pb-24">
      {/* Header */}
      <div className="sticky top-0 bg-[#0f0f0f] pt-6 pb-3 px-4 z-10">
        <p className="text-gray-400 text-sm">{format(new Date(), "yyyy년 M월 d일 (EEE)", { locale: ko })}</p>
        <div className="flex items-center justify-between mt-1">
          <h1 className="text-xl font-bold text-white">대시보드</h1>
          {todaySession ? (
            todaySession.didWorkout ? (
              <span className="bg-[#22c55e]/20 text-[#22c55e] text-xs px-3 py-1 rounded-full font-medium">
                ✓ 오늘 완료
              </span>
            ) : (
              <span className="bg-gray-700/50 text-gray-400 text-xs px-3 py-1 rounded-full">
                오늘 휴식
              </span>
            )
          ) : (
            <span className="bg-yellow-500/20 text-yellow-400 text-xs px-3 py-1 rounded-full">
              미기록
            </span>
          )}
        </div>
      </div>

      <div className="px-4 space-y-5">
        {/* Section 1: 소홀한 종목 + 오늘의 목표 */}
        <div className="bg-[#1a1a1a] rounded-2xl p-4">
          <div className="flex items-center justify-between mb-1">
            <h2 className="text-sm font-semibold text-white">소홀한 종목 순위 💪</h2>
            <span className="text-xs text-gray-500">마지막 수행 기준</span>
          </div>
          <p className="text-xs text-gray-500 mb-3">
            빈도가 낮은 순 · 최근 3회 평균으로 오늘의 목표 제시
          </p>

          {sessions.filter((s) => s.didWorkout).length === 0 ? (
            <p className="text-gray-500 text-sm text-center py-6">
              운동 기록이 없습니다.<br />
              <span className="text-xs">기록을 쌓으면 목표가 자동 설정됩니다.</span>
            </p>
          ) : (
            <>
              <div className="space-y-2">
                {displayGoals.map((g, idx) => {
                  const color = COLORS[g.name];
                  const { text: neglectText, color: neglectColor } = neglectLabel(g.neglectDays);

                  let goalLabel: string;
                  let subLabel: string;
                  if (!g.hasData) {
                    goalLabel = "기록 시작!";
                    subLabel = "아직 수행 기록 없음";
                  } else if (g.isBodyweight) {
                    goalLabel = `${Math.ceil(g.avgMaxReps)}회 이상`;
                    subLabel = `최근 ${g.sessionCount}회 평균 최고 횟수`;
                  } else {
                    goalLabel = `${g.avgMaxWeight.toFixed(1)} kg 이상`;
                    subLabel = `최근 ${g.sessionCount}회 평균 최고 중량`;
                  }

                  return (
                    <div
                      key={g.name}
                      className="rounded-xl px-3 py-2.5"
                      style={{ background: `${color}10`, borderLeft: `3px solid ${color}` }}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span
                              className="text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center shrink-0"
                              style={{ background: color, color: "#000" }}
                            >
                              {idx + 1}
                            </span>
                            <p className="text-sm font-medium text-white truncate">{g.name}</p>
                          </div>
                          <p className="text-xs text-gray-500 mt-0.5 ml-7">{subLabel}</p>
                        </div>
                        <div className="text-right ml-2 shrink-0">
                          <p className="text-sm font-bold" style={{ color }}>
                            {goalLabel}
                          </p>
                          <p className="text-xs mt-0.5" style={{ color: neglectColor }}>
                            {neglectText}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {goals.length > 6 && (
                <button
                  onClick={() => setShowAll(!showAll)}
                  className="mt-3 w-full text-xs text-gray-500 hover:text-white py-1 transition-colors"
                >
                  {showAll ? "접기 ▲" : `+ ${goals.length - 6}개 더 보기 ▼`}
                </button>
              )}
            </>
          )}
        </div>

        {/* Section 2: Weekly volume */}
        <div className="bg-[#1a1a1a] rounded-2xl p-4">
          <h2 className="text-sm font-semibold text-white mb-3">주간 총 볼륨 (최근 8주)</h2>
          <VolumeChart sessions={sessions} />
        </div>

        {/* Section 3: Monthly heatmap */}
        <div className="bg-[#1a1a1a] rounded-2xl p-4">
          <h2 className="text-sm font-semibold text-white mb-3">이달 운동 현황</h2>
          <HeatMap sessions={sessions} />
        </div>
      </div>

      {/* FAB */}
      <button
        onClick={() => navigate("/log")}
        className="fixed bottom-20 right-4 w-14 h-14 rounded-full bg-[#22c55e] text-black text-2xl font-bold shadow-lg flex items-center justify-center hover:bg-[#16a34a] transition-colors z-40"
      >
        +
      </button>
    </div>
  );
}

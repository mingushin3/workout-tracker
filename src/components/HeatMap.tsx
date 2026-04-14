import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay } from "date-fns";
import { WorkoutSession } from "../types";

interface Props {
  sessions: WorkoutSession[];
  month?: Date;
}

export default function HeatMap({ sessions, month = new Date() }: Props) {
  const today = format(new Date(), "yyyy-MM-dd");
  const start = startOfMonth(month);
  const end = endOfMonth(month);
  const days = eachDayOfInterval({ start, end });

  const sessionMap = new Map(sessions.map((s) => [s.date, s]));

  // Pad start so grid aligns with correct weekday (0=Sun)
  const startPad = getDay(start);

  return (
    <div>
      <p className="text-xs text-gray-400 mb-2">{format(month, "yyyy년 M월")} 운동 기록</p>
      <div className="grid grid-cols-7 gap-1 text-center text-[10px] text-gray-500 mb-1">
        {["일", "월", "화", "수", "목", "금", "토"].map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {/* empty cells before month start */}
        {Array.from({ length: startPad }).map((_, i) => (
          <div key={`pad-${i}`} />
        ))}
        {days.map((day) => {
          const dateStr = format(day, "yyyy-MM-dd");
          const session = sessionMap.get(dateStr);
          const isToday = dateStr === today;
          const didWork = session?.didWorkout === true;
          const noWork = session && !session.didWorkout;

          let bg = "bg-[#2a2a2a]";
          if (didWork) bg = "bg-[#22c55e]";
          else if (noWork) bg = "bg-[#4a4a4a]";

          return (
            <div
              key={dateStr}
              title={dateStr}
              className={`w-full aspect-square rounded-sm ${bg} ${
                isToday ? "ring-2 ring-white ring-offset-1 ring-offset-[#0f0f0f]" : ""
              }`}
            />
          );
        })}
      </div>
      <div className="flex items-center gap-3 mt-2 text-[10px] text-gray-400">
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-[#22c55e] inline-block" /> 운동함</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-[#4a4a4a] inline-block" /> 쉼</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-[#2a2a2a] inline-block" /> 미기록</span>
      </div>
    </div>
  );
}

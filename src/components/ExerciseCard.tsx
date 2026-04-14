import { ExerciseLog, ExerciseName, SetDetail } from "../types";

interface Props {
  log: ExerciseLog;
  onChange: (updated: ExerciseLog) => void;
  onRemove: () => void;
}

function calcVolume(sets: SetDetail[]): number {
  return sets.reduce((sum, s) => sum + s.weight * s.reps, 0);
}

export default function ExerciseCard({ log, onChange, onRemove }: Props) {
  const updateSet = (index: number, field: keyof SetDetail, value: number) => {
    const sets = log.sets.map((s, i) =>
      i === index ? { ...s, [field]: value } : s
    );
    onChange({ ...log, sets, totalVolume: calcVolume(sets) });
  };

  const addSet = () => {
    const sets = [...log.sets, { weight: 0, reps: 0 }];
    onChange({ ...log, sets, totalVolume: calcVolume(sets) });
  };

  const removeSet = (index: number) => {
    const sets = log.sets.filter((_, i) => i !== index);
    onChange({ ...log, sets, totalVolume: calcVolume(sets) });
  };

  return (
    <div className="bg-[#222] rounded-xl p-4 mb-3">
      <div className="flex items-center justify-between mb-3">
        <span className="font-semibold text-white">{log.name as ExerciseName}</span>
        <div className="flex items-center gap-2">
          <span className="text-xs text-[#22c55e]">총 {log.totalVolume.toLocaleString()} kg</span>
          <button
            onClick={onRemove}
            className="text-gray-500 hover:text-red-400 text-sm px-1"
          >
            ✕
          </button>
        </div>
      </div>

      {log.sets.length > 0 && (
        <div className="flex text-xs text-gray-400 mb-1 px-1 gap-2">
          <span className="w-6 text-center">#</span>
          <span className="flex-1 text-center">무게 (kg)</span>
          <span className="flex-1 text-center">횟수</span>
          <span className="w-6" />
        </div>
      )}

      {log.sets.map((set, i) => (
        <div key={i} className="flex items-center gap-2 mb-2">
          <span className="w-6 text-center text-xs text-gray-500">{i + 1}</span>
          <input
            type="number"
            min="0"
            value={set.weight || ""}
            placeholder="0"
            onChange={(e) => updateSet(i, "weight", parseFloat(e.target.value) || 0)}
            className="flex-1 bg-[#111] border border-[#333] rounded-lg px-3 py-2 text-white text-sm text-center focus:outline-none focus:border-[#22c55e]"
          />
          <input
            type="number"
            min="0"
            value={set.reps || ""}
            placeholder="0"
            onChange={(e) => updateSet(i, "reps", parseInt(e.target.value, 10) || 0)}
            className="flex-1 bg-[#111] border border-[#333] rounded-lg px-3 py-2 text-white text-sm text-center focus:outline-none focus:border-[#22c55e]"
          />
          <button
            onClick={() => removeSet(i)}
            className="w-6 text-gray-500 hover:text-red-400 text-sm"
          >
            ✕
          </button>
        </div>
      ))}

      <button
        onClick={addSet}
        className="w-full mt-1 py-2 rounded-lg border border-dashed border-[#444] text-gray-400 text-sm hover:border-[#22c55e] hover:text-[#22c55e] transition-colors"
      >
        + 세트 추가
      </button>
    </div>
  );
}

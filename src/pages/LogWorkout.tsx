import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { format } from "date-fns";
import { ExerciseLog, ExerciseName, EXERCISE_NAMES } from "../types";
import { generateId, getSessionByDate, saveSession } from "../storage";
import ExerciseCard from "../components/ExerciseCard";

export default function LogWorkout() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const today = format(new Date(), "yyyy-MM-dd");

  // If coming from History edit, pre-fill the date
  const initialDate = searchParams.get("date") ?? today;

  const [date, setDate] = useState(initialDate);
  const [didWorkout, setDidWorkout] = useState(true);
  const [exercises, setExercises] = useState<ExerciseLog[]>([]);
  const [note, setNote] = useState("");
  const [showExPicker, setShowExPicker] = useState(false);
  const [loaded, setLoaded] = useState(false);

  // Load existing session when date changes
  useEffect(() => {
    const existing = getSessionByDate(date);
    if (existing) {
      setDidWorkout(existing.didWorkout);
      setExercises(existing.exercises ?? []);
      setNote(existing.note ?? "");
    } else {
      setDidWorkout(true);
      setExercises([]);
      setNote("");
    }
    setLoaded(true);
  }, [date]);

  const addExercise = (name: ExerciseName) => {
    if (exercises.find((e) => e.name === name)) return;
    setExercises((prev) => [
      ...prev,
      { name, sets: [{ weight: 0, reps: 0 }], totalVolume: 0 },
    ]);
    setShowExPicker(false);
  };

  const updateExercise = (index: number, updated: ExerciseLog) => {
    setExercises((prev) => prev.map((e, i) => (i === index ? updated : e)));
  };

  const removeExercise = (index: number) => {
    setExercises((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSave = () => {
    const existing = getSessionByDate(date);
    const session = {
      id: existing?.id ?? generateId(),
      date,
      didWorkout,
      exercises: didWorkout ? exercises : [],
      note: note || undefined,
    };
    saveSession(session);
    navigate(-1);
  };

  if (!loaded) return null;

  const isEditing = !!getSessionByDate(date);

  return (
    <div className="pb-28 px-4 pt-6">
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-xl font-bold text-white">운동 기록</h1>
        {isEditing && date !== today && (
          <span className="text-xs bg-yellow-500/20 text-yellow-400 px-3 py-1 rounded-full">
            수정 중
          </span>
        )}
      </div>

      {/* Date */}
      <div className="bg-[#1a1a1a] rounded-2xl p-4 mb-4">
        <label className="text-xs text-gray-400 mb-1 block">날짜</label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="bg-transparent text-white text-sm w-full focus:outline-none"
        />
      </div>

      {/* Did workout toggle */}
      <div className="bg-[#1a1a1a] rounded-2xl p-4 mb-4">
        <p className="text-sm text-white mb-3">운동했나요?</p>
        <div className="flex gap-3">
          <button
            onClick={() => setDidWorkout(true)}
            className={`flex-1 py-2 rounded-xl text-sm font-medium transition-colors ${
              didWorkout
                ? "bg-[#22c55e] text-black"
                : "bg-[#2a2a2a] text-gray-400"
            }`}
          >
            Yes 💪
          </button>
          <button
            onClick={() => setDidWorkout(false)}
            className={`flex-1 py-2 rounded-xl text-sm font-medium transition-colors ${
              !didWorkout
                ? "bg-[#444] text-white"
                : "bg-[#2a2a2a] text-gray-400"
            }`}
          >
            No 😴
          </button>
        </div>
      </div>

      {/* Exercises */}
      {didWorkout && (
        <>
          {exercises.map((ex, i) => (
            <ExerciseCard
              key={ex.name}
              log={ex}
              onChange={(updated) => updateExercise(i, updated)}
              onRemove={() => removeExercise(i)}
            />
          ))}

          <button
            onClick={() => setShowExPicker(!showExPicker)}
            className="w-full py-3 rounded-2xl border border-dashed border-[#444] text-gray-400 text-sm hover:border-[#22c55e] hover:text-[#22c55e] transition-colors mb-2"
          >
            + 종목 추가
          </button>

          {showExPicker && (
            <div className="bg-[#1a1a1a] rounded-2xl p-3 mb-4 grid grid-cols-2 gap-2">
              {EXERCISE_NAMES.filter((n) => !exercises.find((e) => e.name === n)).map(
                (name) => (
                  <button
                    key={name}
                    onClick={() => addExercise(name)}
                    className="py-2 px-3 bg-[#2a2a2a] rounded-xl text-sm text-white hover:bg-[#22c55e] hover:text-black transition-colors"
                  >
                    {name}
                  </button>
                )
              )}
              {EXERCISE_NAMES.every((n) => exercises.find((e) => e.name === n)) && (
                <p className="col-span-2 text-center text-xs text-gray-500 py-2">
                  모든 종목이 추가되었습니다.
                </p>
              )}
            </div>
          )}
        </>
      )}

      {/* Note */}
      <div className="bg-[#1a1a1a] rounded-2xl p-4 mb-6">
        <label className="text-xs text-gray-400 mb-2 block">메모 (선택)</label>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="오늘의 컨디션, 특이사항..."
          rows={3}
          className="w-full bg-transparent text-white text-sm resize-none focus:outline-none placeholder-gray-600"
        />
      </div>

      {/* Save */}
      <button
        onClick={handleSave}
        className="w-full py-4 rounded-2xl bg-[#22c55e] text-black font-bold text-base hover:bg-[#16a34a] transition-colors"
      >
        저장하기
      </button>
    </div>
  );
}

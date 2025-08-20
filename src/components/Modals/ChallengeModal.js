// src/components/Modals/ChallengeModal.js
import React, { useMemo, useState } from "react";
import {
  X,
  Trophy,
  Flame,
  RefreshCw,
  CheckCircle2,
  ShieldAlert,
} from "lucide-react";

const ChallengeModal = ({
  open,
  onClose,
  series = [],
  completedCount = 0,
  consecutiveMisses = 0,
  currentStreak = 0,
  markTodayDone,
  restartChallenge,
  todayIndex,
  milestones = [7, 30, 50, 75],
  unlockedBadges = [],
}) => {
  const [confirming, setConfirming] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false); // NEW state for rules modal

  // ------- derived -------
  const totalDays = 75;
  const clampedCompleted = Math.min(completedCount || 0, totalDays);
  const progressPct = Math.round((clampedCompleted / totalDays) * 100);

  const todayDone = useMemo(() => {
    if (!Array.isArray(series) || series.length === 0) return false;
    if (typeof todayIndex === "number" && series[todayIndex]) {
      return !!series[todayIndex].completed;
    }
    const last = series[series.length - 1];
    return !!last?.completed;
  }, [series, todayIndex]);

  // ------- ring path -------
  const size = 128;
  const stroke = 12;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const dash = (progressPct / 100) * c;

  // ------- styling helpers -------
  const statCard =
    "flex-1 rounded-xl border border-black/5 bg-white/70 backdrop-blur p-4";
  const label = "text-xs uppercase tracking-wide text-gray-500";
  const value = "mt-1 text-2xl font-extrabold text-gray-900";

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center"
      aria-modal="true"
      role="dialog"
    >
      {/* Backdrop */}
      <button
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
        aria-label="Close"
      />

      {/* Modal card */}
      <div className="relative mx-4 w-full max-w-4xl overflow-hidden rounded-2xl shadow-2xl">
        {/* glossy header band */}
        <div className="absolute inset-x-0 -top-16 h-40 bg-gradient-to-b from-purple-500/30 to-transparent pointer-events-none" />

        <div className="relative rounded-2xl bg-[linear-gradient(135deg,#FFF6D6_0%,#FFE89A_40%,#FDE68A_60%,#F8F1FF_100%)] border border-black/10">
          {/* Header */}
          <div className="flex items-center justify-between px-6 pt-6">
            <div className="flex items-center gap-3">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-purple-600 text-white shadow">
                <Trophy size={20} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  75-Day Challenge
                </h2>
                <p className="text-xs text-gray-600">
                  Stay consistent. Two consecutive misses reset your streak.
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="rounded-full p-2 text-gray-700 hover:bg-black/5"
              aria-label="Close modal"
            >
              <X size={18} />
            </button>
          </div>

          {/* Body */}
          <div className="grid gap-6 px-6 pb-6 pt-4 md:grid-cols-2">
            {/* Progress Ring + CTA */}
            <div className="rounded-2xl border border-black/5 bg-white/70 p-5 backdrop-blur">
              <div className="flex items-center justify-between">
                <div className="text-sm font-semibold text-gray-800">
                  Overall Progress
                </div>
                <div className="text-xs font-medium text-purple-700">
                  {clampedCompleted}/{totalDays} days
                </div>
              </div>

              <div className="mt-4 flex items-center gap-5">
                {/* Progress Ring */}
                <div className="relative h-32 w-32">
                  <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
                    <circle
                      cx={size / 2}
                      cy={size / 2}
                      r={r}
                      stroke="#E5E7EB"
                      strokeWidth={stroke}
                      fill="none"
                    />
                    <circle
                      cx={size / 2}
                      cy={size / 2}
                      r={r}
                      stroke="url(#grad)"
                      strokeWidth={stroke}
                      fill="none"
                      strokeLinecap="round"
                      strokeDasharray={`${dash} ${c - dash}`}
                      transform={`rotate(-90 ${size / 2} ${size / 2})`}
                    />
                    <defs>
                      <linearGradient id="grad" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#8B5CF6" />
                        <stop offset="100%" stopColor="#F59E0B" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="absolute inset-0 grid place-items-center">
                    <span className="text-xl font-extrabold text-gray-900">
                      {progressPct}%
                    </span>
                  </div>
                </div>

                {/* CTA + small facts */}
                <div className="flex-1">
                  <div className="grid grid-cols-2 gap-3">
                    <div className={statCard}>
                      <div className={label}>Current Streak</div>
                      <div className={`${value} flex items-center gap-1`}>
                        <Flame className="text-orange-500" size={18} />
                        {currentStreak}d
                      </div>
                    </div>
                    <div className={statCard}>
                      <div className={label}>Misses (last)</div>
                      <div className={`${value} flex items-center gap-1`}>
                        <ShieldAlert className="text-red-500" size={18} />
                        {consecutiveMisses}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex gap-3">
                    <button
                      onClick={markTodayDone}
                      disabled={todayDone}
                      className={`flex-1 rounded-xl px-4 py-3 text-sm font-semibold shadow transition
                        ${
                          todayDone
                            ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                            : "bg-purple-600 text-white hover:opacity-95 active:scale-[.99]"
                        }
                      `}
                    >
                      {todayDone ? "Day Completed 🎉" : "Mark Today Done ✅"}
                    </button>

                    <button
                      onClick={() => setConfirming(true)}
                      className="rounded-xl bg-white px-4 py-3 text-sm font-semibold text-red-600 ring-1 ring-red-200 hover:bg-red-50"
                    >
                      <div className="flex items-center gap-2">
                        <RefreshCw size={16} />
                        Restart
                      </div>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Milestones / Badges */}
            <div className="rounded-2xl border border-black/5 bg-white/70 p-5 backdrop-blur">
              <div className="mb-3 flex items-center justify-between">
                <div className="text-sm font-semibold text-gray-800">
                  Milestones & Badges
                </div>
                <span className="text-xs text-gray-600">
                  Unlocks at: {milestones.join(", ")} days
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {milestones.map((m) => {
                  const unlocked = clampedCompleted >= m;
                  const label =
                    m === 7
                      ? "🔥 One Week Warrior"
                      : m === 30
                      ? "⚡ 30-Day Beast"
                      : m === 50
                      ? "💪 Halfway Legend"
                      : "🏆 Ultimate Finisher";

                  return (
                    <div
                      key={m}
                      className={`rounded-xl border p-4 transition ${
                        unlocked
                          ? "border-yellow-300 bg-gradient-to-br from-yellow-50 to-purple-50"
                          : "border-gray-200 bg-white opacity-70"
                      }`}
                    >
                      <div className="text-xs font-semibold text-gray-700">
                        Day {m}
                      </div>
                      <div className="mt-1 flex items-center justify-between">
                        <div className="text-sm font-bold text-gray-900">
                          {label}
                        </div>
                        {unlocked ? (
                          <CheckCircle2 className="text-green-600" size={18} />
                        ) : (
                          <div className="text-xs text-gray-400">Locked</div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Mini grid preview of run */}
              <div className="mt-5">
                <div className="mb-2 text-xs font-semibold text-gray-600">
                  Progress Grid
                </div>
                <div className="grid grid-cols-10 gap-1 rounded-lg border border-black/5 bg-white p-2">
                  {Array.from({ length: totalDays }).map((_, i) => {
                    const done = !!series?.[i]?.completed;
                    return (
                      <div
                        key={i}
                        className={`h-6 w-6 rounded-md text-[10px] grid place-items-center
                          ${
                            done
                              ? "bg-purple-600 text-white"
                              : "bg-gray-100 text-gray-500"
                          }
                        `}
                        title={`Day ${i + 1}: ${done ? "Done" : "Pending"}`}
                      >
                        {i + 1}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Footer with Rules Button */}
          <div className="mt-4 flex items-center justify-between bg-yellow-50 rounded-lg p-3 text-sm text-gray-700">
            <p>
              <span className="font-medium">💡 Tip:</span> You can miss a single
              day, but two consecutive misses reset your challenge to Day 1.
            </p>
            <button
              onClick={() => setRulesOpen(true)}
              className="ml-4 rounded-lg bg-purple-600 text-white px-3 py-1 text-sm font-semibold shadow hover:opacity-90"
            >
              View Rules
            </button>
          </div>
        </div>

        {/* Confirm restart dialog */}
        {confirming && (
          <div className="absolute inset-0 z-[75] grid place-items-center">
            <button
              className="absolute inset-0 bg-black/60"
              onClick={() => setConfirming(false)}
              aria-label="Close confirm"
            />
            <div className="relative w-[92%] max-w-md rounded-2xl border border-black/10 bg-white p-6 shadow-xl">
              <div className="flex items-center gap-2 text-red-600">
                <ShieldAlert size={18} />
                <div className="text-sm font-bold">Restart Challenge?</div>
              </div>
              <p className="mt-2 text-sm text-gray-700">
                This will clear your current progress and start again from Day 1.
              </p>
              <div className="mt-4 flex items-center justify-end gap-3">
                <button
                  onClick={() => setConfirming(false)}
                  className="rounded-lg px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  onClick={async () => {
                    await Promise.resolve(restartChallenge?.());
                    setConfirming(false);
                  }}
                  className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:opacity-95 active:scale-[.99]"
                >
                  Yes, restart
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Rules Modal */}
        {rulesOpen && (
          <div className="absolute inset-0 z-[80] grid place-items-center">
            <button
              className="absolute inset-0 bg-black/60"
              onClick={() => setRulesOpen(false)}
            />
            <div className="relative w-[92%] max-w-lg rounded-2xl bg-white p-6 shadow-xl">
              <h3 className="text-lg font-bold mb-3">📋 Daily Rules</h3>
              <ul className="list-disc list-inside space-y-2 text-gray-700">
                <li>💧 Drink enough water to meet your daily hydration goal.</li>
                <li>📖 Read 10 pages of a personal growth or learning book.</li>
                <li>🏋️‍♂️ Complete two workouts (at least one outdoors).</li>
                <li>📸 Take a daily full-body progress photo.</li>
                <li>🧠 Dedicate time to building or improving a key skill.</li>
              </ul>
              <div className="mt-4 text-right">
                <button
                  onClick={() => setRulesOpen(false)}
                  className="rounded-lg bg-purple-600 text-white px-4 py-2 text-sm font-semibold hover:opacity-90"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChallengeModal;

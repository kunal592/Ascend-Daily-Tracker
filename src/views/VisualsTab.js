// src/views/VisualsTab.js
import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";
import { BarChart2, Award } from "lucide-react";
import { motion } from "framer-motion";

const VisualsTab = ({
  monthlySummary,
  prevMonthlySummary,
  selectedDate,
  challengeData,
  milestones,
  unlockedBadges,
  completedCount = 0,   // ✅ NEW: completed days (XP source)
}) => {
  if (!monthlySummary) {
    return (
      <p className="text-center text-gray-500 italic">
        Loading monthly stats...
      </p>
    );
  }

  // ---------------- LEVEL & XP CALC ----------------
  const level = Math.floor(completedCount / 10) + 1; // Level up every 10 days
  const xpProgress = (completedCount % 10) * 10; // % toward next level (10 days = 100%)

  // ---------------- MONTH NAMES ----------------
  const currentMonthName = new Date(selectedDate).toLocaleString("default", {
    month: "long",
    year: "numeric",
  });
  const prevMonthDate = new Date(
    new Date(selectedDate).setMonth(new Date(selectedDate).getMonth() - 1)
  );
  const prevMonthName = prevMonthDate.toLocaleString("default", {
    month: "long",
    year: "numeric",
  });

  // ---------------- CATEGORY DATA ----------------
  const categoryData = [
    { name: "Exercise (mins)", value: monthlySummary.exerciseMinutes },
    { name: "Work (hours)", value: monthlySummary.workHours },
    { name: "Completed To-Dos", value: monthlySummary.completedTodos },
    { name: "Food Entries", value: monthlySummary.foodEntries },
    { name: "Project Entries", value: monthlySummary.projectEntries },
    { name: "Wealth (tasks)", value: monthlySummary.wealthCompleted },
    { name: "Code Tasks", value: monthlySummary.codeTasksCompleted },
    { name: "Water (ml)", value: monthlySummary.waterIntakeTotal },
  ];

  // ---------------- SCORE COMPARISON ----------------
  const pieData = [
    { name: currentMonthName, value: monthlySummary.totalScore, color: "#8b5cf6" },
    {
      name: prevMonthName,
      value: prevMonthlySummary ? prevMonthlySummary.totalScore : 0,
      color: "#facc15",
    },
  ];
  const COLORS = ["#8b5cf6", "#facc15"];

  let changeText = "No data for comparison yet.";
  if (
    monthlySummary.totalScore &&
    prevMonthlySummary &&
    prevMonthlySummary.totalScore > 0
  ) {
    const percentageChange = (
      ((monthlySummary.totalScore - prevMonthlySummary.totalScore) /
        prevMonthlySummary.totalScore) *
      100
    ).toFixed(2);
    if (percentageChange > 0) changeText = `✨ Improved +${percentageChange}%`;
    else if (percentageChange < 0) changeText = `⚠️ Decreased ${percentageChange}%`;
    else changeText = "No change from last month.";
  } else if (
    monthlySummary.totalScore > 0 &&
    (!prevMonthlySummary || prevMonthlySummary.totalScore === 0)
  ) {
    changeText = "🚀 Great start this month!";
  }

  // ---------------- STREAK GRAPH ----------------
  const streakGraphData =
    challengeData?.map((d) => ({
      day: `Day ${d.day}`,
      status: d.completed ? 1 : 0,
    })) || [];

  return (
    <div className="p-6">
      {/* HEADER */}
      <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
        <BarChart2 className="w-7 h-7 text-purple-500" />
        Monthly Progress - {currentMonthName}
      </h2>

      {/* ---------------- LEVEL / XP BAR ---------------- */}
      <div className="mb-10 flex items-center gap-4">
        {/* Level Badge */}
        <div className="flex flex-col items-center">
          <div className="w-16 h-16 rounded-full bg-yellow-400 flex items-center justify-center font-bold text-white text-xl shadow-lg">
            Lv {level}
          </div>
          <p className="mt-1 text-xs text-gray-600">Level</p>
        </div>

        {/* XP Progress */}
        <div className="flex-1">
          <div className="w-full bg-gray-200 rounded-full h-6 shadow-inner">
            <div
              className="bg-gradient-to-r from-purple-500 to-purple-700 h-6 rounded-full text-xs text-white font-semibold flex items-center justify-center"
              style={{ width: `${xpProgress}%` }}
            >
              {xpProgress}%
            </div>
          </div>
          <p className="text-sm text-gray-600 mt-1">
            {completedCount} Days Completed
          </p>
        </div>
      </div>

      {/* ---------------- CATEGORY BREAKDOWN + PIE ---------------- */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
        {/* Category Breakdown */}
        <motion.div
          className="p-5 rounded-xl shadow-md bg-gradient-to-br from-yellow-100 to-yellow-200"
          whileHover={{ scale: 1.02 }}
        >
          <h3 className="text-lg font-bold text-yellow-800 mb-3">
            🏋️ Category Breakdown
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={categoryData}>
              <XAxis
                dataKey="name"
                angle={-30}
                textAnchor="end"
                height={70}
                style={{ fontSize: "0.7rem", fill: "#333" }}
              />
              <YAxis tick={{ fill: "#333" }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="value" fill="#facc15" name="Progress" />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Overall Score Comparison */}
        <motion.div
          className="p-5 rounded-xl shadow-md bg-gradient-to-br from-purple-100 to-purple-200 flex flex-col items-center"
          whileHover={{ scale: 1.02 }}
        >
          <h3 className="text-lg font-bold text-purple-700 mb-3">
            ⚡ Overall Score
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                outerRadius={90}
                dataKey="value"
                label={({ name, percent }) =>
                  `${name}: ${(percent * 100).toFixed(0)}%`
                }
              >
                {pieData.map((entry, index) => (
                  <Cell key={index} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
          <p className="text-md font-medium mt-3 text-gray-700">{changeText}</p>
        </motion.div>
      </div>

      {/* ---------------- CHALLENGE CONSISTENCY ---------------- */}
      <motion.div
        className="p-5 rounded-xl shadow-md bg-gradient-to-br from-red-100 to-red-200 mb-10"
        whileHover={{ scale: 1.01 }}
      >
        <h3 className="text-lg font-bold text-red-700 mb-3">
          🎯 75-Day Challenge Consistency
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={streakGraphData}>
            <XAxis dataKey="day" interval={5} tick={{ fill: "#333" }} />
            <YAxis tick={{ fill: "#333" }} domain={[0, 1]} ticks={[0, 1]} />
            <Tooltip formatter={(val) => (val === 1 ? "✅ Completed" : "❌ Missed")} />
            <Line
              type="monotone"
              dataKey="status"
              stroke="#ef4444"
              strokeWidth={3}
              dot={{ r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </motion.div>

      {/* ---------------- UNLOCKED BADGES ---------------- */}
      <motion.div
        className="p-6 rounded-xl shadow-md bg-gradient-to-br from-green-100 to-green-200"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h3 className="text-lg font-bold text-green-700 mb-3">
          🎖️ Unlocked Badges
        </h3>
        {unlockedBadges?.length === 0 ? (
          <p className="text-gray-500 italic">No badges yet. Keep going!</p>
        ) : (
          <ul className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {unlockedBadges.map((badge, idx) => (
              <motion.li
                key={idx}
                className="p-4 bg-white border border-green-400 rounded-lg text-center font-semibold text-green-700 shadow-sm"
                whileHover={{ scale: 1.05 }}
              >
                <Award className="w-6 h-6 mx-auto text-green-500 mb-2" />
                {badge}
              </motion.li>
            ))}
          </ul>
        )}
      </motion.div>
    </div>
  );
};

export default VisualsTab;

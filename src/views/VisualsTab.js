import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { BarChart2 } from 'lucide-react';

const VisualsTab = ({ monthlySummary, prevMonthlySummary, selectedDate }) => {
  if (!monthlySummary) {
    return <p className="text-center text-gray-600 italic">Loading monthly data...</p>;
  }

  const currentMonthName = new Date(selectedDate).toLocaleString('default', { month: 'long', year: 'numeric' });
  const prevMonthDate = new Date(new Date(selectedDate).setMonth(new Date(selectedDate).getMonth() - 1));
  const prevMonthName = prevMonthDate.toLocaleString('default', { month: 'long', year: 'numeric' });

  // Data for Category Breakdown Bar Chart
  const categoryData = [
    { name: 'Exercise (mins)', value: monthlySummary.exerciseMinutes },
    { name: 'Work (hours)', value: monthlySummary.workHours },
    { name: 'Completed To-Dos', value: monthlySummary.completedTodos },
    { name: 'Food Entries', value: monthlySummary.foodEntries },
    { name: 'Project Entries', value: monthlySummary.projectEntries },
    { name: 'Wealth (tasks)', value: monthlySummary.wealthCompleted },
    { name: 'Code Tasks (comp)', value: monthlySummary.codeTasksCompleted },
    { name: 'Water (ml)', value: monthlySummary.waterIntakeTotal },
  ];

  // Data for Overall Score Comparison Pie Chart
  const pieData = [
    { name: currentMonthName, value: monthlySummary.totalScore, color: '#6366F1' },
    { name: prevMonthName, value: prevMonthlySummary ? prevMonthlySummary.totalScore : 0, color: '#818CF8' },
  ];
  const COLORS = ['#6366F1', '#818CF8']; // Colors for the pie chart segments

  // Calculate percentage change
  let percentageChange = 0;
  let changeText = '';
  if (monthlySummary.totalScore && prevMonthlySummary && prevMonthlySummary.totalScore > 0) {
    percentageChange = ((monthlySummary.totalScore - prevMonthlySummary.totalScore) / prevMonthlySummary.totalScore * 100).toFixed(2);
    if (percentageChange > 0) {
      changeText = `Improved! +${percentageChange}%`;
    } else if (percentageChange < 0) {
      changeText = `Score Decreased: ${percentageChange}%`;
    } else {
      changeText = 'Your overall score is the same as last month.';
    }
  } else if (monthlySummary.totalScore > 0 && (!prevMonthlySummary || prevMonthlySummary.totalScore === 0)) {
    changeText = 'Great start this month!';
  } else {
    changeText = 'No data for comparison yet.';
  }


  return (
    <div className="p-4 bg-purple-50 rounded-lg border border-purple-200 animate-fade-in">
      <h2 className="text-xl font-semibold text-purple-800 mb-4 flex items-center">
        <BarChart2 className="w-6 h-6 mr-2 text-purple-600" />
        Monthly Progress Visuals - {currentMonthName}
      </h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Category Breakdown Bar Chart */}
        <div className="bg-white p-4 rounded-lg shadow-sm">
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Category Breakdown</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={categoryData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} interval={0} style={{ fontSize: '0.75rem' }} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="value" fill="#6366F1" name="Total Value" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Overall Score Comparison (Pie Chart) */}
        <div className="bg-white p-4 rounded-lg shadow-sm flex flex-col items-center justify-center">
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Overall Score Comparison</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                labelLine={false}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
          <p className={`text-xl font-bold mt-4 ${percentageChange > 0 ? 'text-green-700' : percentageChange < 0 ? 'text-red-700' : 'text-gray-700'}`}>
            {changeText}
          </p>
        </div>
      </div>

      {/* Monthly Summary Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white p-4 rounded-lg shadow-sm">
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Current Month ({currentMonthName})</h3>
          <ul className="list-disc list-inside space-y-1 text-gray-700">
            <li>Total Exercise: {monthlySummary.exerciseMinutes} mins</li>
            <li>Total Work: {monthlySummary.workHours} hours</li>
            <li>Completed To-Dos: {monthlySummary.completedTodos}</li>
            <li>Food Entries: {monthlySummary.foodEntries}</li>
            <li>Project Entries: {monthlySummary.projectEntries}</li>
            <li>Wealth Ideas/Tasks: {monthlySummary.wealthCompleted} completed</li>
            <li>Code Tasks Completed: {monthlySummary.codeTasksCompleted}</li>
            <li>Money Spent: ${monthlySummary.moneySpentTotal.toFixed(2)}</li>
            <li>Water Intake: {monthlySummary.waterIntakeTotal} ml</li>
          </ul>
          <p className="text-xl font-bold text-indigo-700 mt-3">
            Overall Score: {monthlySummary.totalScore.toFixed(1)}
          </p>
        </div>

        {prevMonthlySummary && (
          <div className="bg-white p-4 rounded-lg shadow-sm">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Previous Month ({prevMonthName})</h3>
            <ul className="list-disc list-inside space-y-1">
              <li>Total Exercise: {prevMonthlySummary.exerciseMinutes} mins</li>
              <li>Total Work: {prevMonthlySummary.workHours} hours</li>
              <li>Completed To-Dos: {prevMonthlySummary.completedTodos}</li>
              <li>Food Entries: {prevMonthlySummary.foodEntries}</li>
              <li>Project Entries: {prevMonthlySummary.projectEntries}</li>
              <li>Wealth Ideas/Tasks: {prevMonthlySummary.wealthCompleted} completed</li>
              <li>Code Tasks Completed: {prevMonthlySummary.codeTasksCompleted}</li>
              <li>Money Spent: ${prevMonthlySummary.moneySpentTotal.toFixed(2)}</li>
              <li>Water Intake: {prevMonthlySummary.waterIntakeTotal} ml</li>
            </ul>
            <p className="text-xl font-bold text-indigo-700 mt-3">
              Overall Score: {prevMonthlySummary.totalScore.toFixed(1)}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default VisualsTab;

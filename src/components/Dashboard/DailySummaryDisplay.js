import React from 'react';
import { ListTodo } from 'lucide-react'; // Import ListTodo icon for pending tasks section

const DailySummaryDisplay = ({ currentDayEntries, selectedDate, isCollapsed, toggleCollapse, onShowDescription }) => { // Added onShowDescription prop
  // Add a check here: if currentDayEntries is null, render a loading state or nothing
  if (!currentDayEntries) {
    return (
      <div className="mt-8 p-6 border border-gray-300 rounded-xl bg-gray-50 shadow-inner text-center animate-fade-in">
        <p className="text-gray-600 italic">No entries for this date, or data is loading...</p>
      </div>
    );
  }

  return (
    <div className="mt-8 p-6 border border-gray-300 rounded-xl bg-gray-50 shadow-inner animate-fade-in">
      <button
        onClick={toggleCollapse}
        className="w-full flex justify-between items-center text-2xl font-bold text-gray-800 mb-4 px-2 py-1 rounded-lg hover:bg-gray-100 transition-colors"
      >
        <span>Entries for {selectedDate}</span>
        <span>{isCollapsed ? '▼' : '▲'}</span>
      </button>

      {!isCollapsed && (
        <div className="animate-fade-in">
          {currentDayEntries.exercise && currentDayEntries.exercise.length > 0 && (
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-blue-700 mb-2">Exercise:</h3>
              <ul className="list-disc list-inside space-y-1">
                {currentDayEntries.exercise.map((item, index) => (
                  <li key={index} className={`text-gray-700 ${item.status === 'Completed' ? 'line-through text-gray-500' : ''}`}>
                    <span className="font-medium">{item.type}</span> for {item.duration} mins {item.weight ? `(${item.weight} kg)` : ''} (Intensity: {item.intensity}/5) - <span className={`font-semibold ${item.status === 'Completed' ? 'text-green-600' : 'text-orange-600'}`}>{item.status}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {currentDayEntries.work && currentDayEntries.work.length > 0 && (
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-green-700 mb-2">Work:</h3>
              <ul className="list-disc list-inside space-y-1">
                {currentDayEntries.work.map((item, index) => (
                  <li key={index} className="text-gray-700">
                    <span className="font-medium">{item.project}</span>: {item.task} ({item.timeSpent} hours)
                  </li>
                ))}
              </ul>
            </div>
          )}

          {currentDayEntries.projects && currentDayEntries.projects.length > 0 && (
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-indigo-700 mb-2">Projects:</h3>
              <ul className="list-disc list-inside space-y-1">
                {currentDayEntries.projects.map((item, index) => (
                  <li key={index} className="text-gray-700">
                    <span className="font-medium">{item.name}</span>: {item.progress}% - {item.notes}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {currentDayEntries.codeTasks && currentDayEntries.codeTasks.length > 0 && (
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-gray-700 mb-2">Code Tasks:</h3>
              <ul className="list-disc list-inside space-y-1">
                {currentDayEntries.codeTasks.map((item, index) => (
                  <li key={index} className={`text-gray-700 ${item.status === 'Completed' ? 'line-through text-gray-500' : ''}`}>
                    <span className="font-medium">{item.task}</span> - <span className={`font-semibold ${item.status === 'Completed' ? 'text-green-600' : 'text-orange-600'}`}>{item.status}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {currentDayEntries.food && currentDayEntries.food.length > 0 && (
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-orange-700 mb-2">Food:</h3>
              <ul className="list-disc list-inside space-y-1">
                {currentDayEntries.food.map((item, index) => (
                  <li key={index} className={`text-gray-700 ${item.status === 'Completed' ? 'line-through text-gray-500' : ''}`}>
                    <span
                      className="font-medium cursor-pointer hover:underline"
                      onClick={() => onShowDescription(item.description)} // Clickable description
                    >
                      {item.meal}: {item.description}
                    </span>
                    {item.calories && ` (${item.calories} kcal)`} {/* Added kcal unit */}
                    {item.status && ` - `}
                    {item.status && <span className={`font-semibold ${item.status === 'Completed' ? 'text-green-600' : 'text-orange-600'}`}>{item.status}</span>}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {currentDayEntries.wealth && currentDayEntries.wealth.length > 0 && (
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-red-700 mb-2">Wealth Ideas/Tasks:</h3>
              <ul className="list-disc list-inside space-y-1">
                {currentDayEntries.wealth.map((item, index) => (
                  <li key={index} className={`text-gray-700 ${item.status === 'Completed' ? 'line-through text-gray-500' : ''}`}>
                    <span className="font-medium">{item.task}</span> - <span className={`font-semibold ${item.status === 'Completed' ? 'text-green-600' : 'text-orange-600'}`}>{item.status}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {currentDayEntries.moneySpent && currentDayEntries.moneySpent.length > 0 && (
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-yellow-700 mb-2">Money Spent:</h3>
              <ul className="list-disc list-inside space-y-1">
                {currentDayEntries.moneySpent.map((item, index) => (
                  <li key={index} className="text-gray-700">
                    <span className="font-medium">{item.item}</span>: ${item.amount} ({item.category})
                  </li>
                ))}
              </ul>
            </div>
          )}

          {currentDayEntries.todo && currentDayEntries.todo.length > 0 && (
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-purple-700 mb-2">To-Do:</h3>
              <ul className="list-disc list-inside space-y-1">
                {currentDayEntries.todo.map((item, index) => (
                  <li key={index} className={`text-gray-700 ${item.status === 'Completed' ? 'line-through text-gray-500' : ''}`}>
                    <span className="font-medium">{item.task}</span> - <span className={`font-semibold ${item.status === 'Completed' ? 'text-green-600' : 'text-orange-600'}`}>{item.status}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {currentDayEntries.reflection && (
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-gray-700 mb-2">Daily Reflection:</h3>
              <p className="text-gray-700 italic">{currentDayEntries.reflection}</p>
            </div>
          )}

          <div className="mb-4">
            <h3 className="text-lg font-semibold text-blue-700 mb-2">Water Intake:</h3>
            <p className="text-gray-700">{currentDayEntries.waterIntake || 0} ml</p>
          </div>

          {
              (!currentDayEntries.exercise || currentDayEntries.exercise.length === 0) &&
              (!currentDayEntries.work || currentDayEntries.work.length === 0) &&
              (!currentDayEntries.food || currentDayEntries.food.length === 0) &&
              (!currentDayEntries.projects || currentDayEntries.projects.length === 0) &&
              (!currentDayEntries.moneySpent || currentDayEntries.moneySpent.length === 0) &&
              (!currentDayEntries.todo || currentDayEntries.todo.length === 0) &&
              (!currentDayEntries.wealth || currentDayEntries.wealth.length === 0) &&
              (!currentDayEntries.reflection) &&
              (currentDayEntries.waterIntake === 0) &&
              (!currentDayEntries.codeTasks || currentDayEntries.codeTasks.length === 0) && (
                  <p className="text-center text-gray-600 italic">No entries for this date yet.</p>
              )
          }
        </div>
      )}
    </div>
  );
};

export default DailySummaryDisplay;

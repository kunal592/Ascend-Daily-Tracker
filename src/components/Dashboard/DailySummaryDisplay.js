import React from 'react';
import { ListTodo } from 'lucide-react'; // Still here if needed

// Glassmorphic animated card wrapper
const Card = ({ title, titleColor, children, index }) => (
  <div
    className="mb-4 p-4 rounded-xl bg-white/60 backdrop-blur-lg border border-white/30 shadow-lg hover:shadow-xl transition-all duration-300 opacity-0 translate-y-4"
    style={{
      animation: `fadeUp 0.5s ease forwards`,
      animationDelay: `${index * 0.1}s`
    }}
  >
    <h3 className={`text-lg font-semibold ${titleColor} mb-2`}>{title}</h3>
    {children}
  </div>
);

const DailySummaryDisplay = ({
  currentDayEntries,
  selectedDate,
  isCollapsed,
  toggleCollapse,
  onShowDescription
}) => {
  if (!currentDayEntries) {
    return (
      <div className="mt-8 p-6 border border-gray-300 rounded-xl bg-gray-50 shadow-inner text-center animate-fade-in">
        <p className="text-gray-800 italic">No entries for this date, or data is loading...</p>
      </div>
    );
  }

  let cardIndex = 0; // for staggered animation delays

  return (
    <div className="mt-8 p-6 rounded-2xl bg-gradient-to-br from-gray-100 to-gray-200 shadow-xl animate-fade-in">
      {/* Collapse Toggle */}
      <button
        onClick={toggleCollapse}
        className="w-full flex justify-between items-center text-2xl font-bold text-black mb-4 px-3 py-2 rounded-lg hover:bg-gray-300 transition-colors"
      >
        <span>Entries for {selectedDate}</span>
        <span>{isCollapsed ? '▼' : '▲'}</span>
      </button>

      {!isCollapsed && (
        <div>
          {currentDayEntries.exercise?.length > 0 && (
            <Card title="Exercise" titleColor="text-blue-700" index={cardIndex++}>
              <ul className="list-disc list-inside space-y-1 text-black">
                {currentDayEntries.exercise.map((item, index) => (
                  <li
                    key={index}
                    className={item.status === 'Completed' ? 'line-through text-gray-500' : ''}
                  >
                    <span className="font-medium">{item.type}</span> for {item.duration} mins{' '}
                    {item.weight ? `(${item.weight} kg)` : ''} (Intensity: {item.intensity}/5) -{' '}
                    <span
                      className={`font-semibold ${
                        item.status === 'Completed' ? 'text-green-600' : 'text-red-600'
                      }`}
                    >
                      {item.status}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {currentDayEntries.work?.length > 0 && (
            <Card title="Work" titleColor="text-green-700" index={cardIndex++}>
              <ul className="list-disc list-inside space-y-1 text-black">
                {currentDayEntries.work.map((item, index) => (
                  <li key={index}>
                    <span className="font-medium">{item.project}</span>: {item.task} ({item.timeSpent}{' '}
                    hours)
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {currentDayEntries.projects?.length > 0 && (
            <Card title="Projects" titleColor="text-indigo-700" index={cardIndex++}>
              <ul className="list-disc list-inside space-y-1 text-black">
                {currentDayEntries.projects.map((item, index) => (
                  <li key={index}>
                    <span className="font-medium">{item.name}</span>: {item.progress}% - {item.notes}
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {currentDayEntries.codeTasks?.length > 0 && (
            <Card title="Code Tasks" titleColor="text-gray-700" index={cardIndex++}>
              <ul className="list-disc list-inside space-y-1 text-black">
                {currentDayEntries.codeTasks.map((item, index) => (
                  <li
                    key={index}
                    className={item.status === 'Completed' ? 'line-through text-gray-500' : ''}
                  >
                    <span className="font-medium">{item.task}</span> -{' '}
                    <span
                      className={`font-semibold ${
                        item.status === 'Completed' ? 'text-green-600' : 'text-red-600'
                      }`}
                    >
                      {item.status}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {currentDayEntries.food?.length > 0 && (
            <Card title="Food" titleColor="text-orange-700" index={cardIndex++}>
              <ul className="list-disc list-inside space-y-1 text-black">
                {currentDayEntries.food.map((item, index) => (
                  <li
                    key={index}
                    className={item.status === 'Completed' ? 'line-through text-gray-500' : ''}
                  >
                    <span
                      className="font-medium cursor-pointer hover:underline"
                      onClick={() => onShowDescription(item.description)}
                    >
                      {item.meal}: {item.description}
                    </span>
                    {item.calories && ` (${item.calories} kcal)`}{' '}
                    {item.status && ` - `}
                    {item.status && (
                      <span
                        className={`font-semibold ${
                          item.status === 'Completed' ? 'text-green-600' : 'text-red-600'
                        }`}
                      >
                        {item.status}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {currentDayEntries.wealth?.length > 0 && (
            <Card title="Wealth Ideas/Tasks" titleColor="text-red-700" index={cardIndex++}>
              <ul className="list-disc list-inside space-y-1 text-black">
                {currentDayEntries.wealth.map((item, index) => (
                  <li
                    key={index}
                    className={item.status === 'Completed' ? 'line-through text-gray-500' : ''}
                  >
                    <span className="font-medium">{item.task}</span> -{' '}
                    <span
                      className={`font-semibold ${
                        item.status === 'Completed' ? 'text-green-600' : 'text-red-600'
                      }`}
                    >
                      {item.status}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {currentDayEntries.moneySpent?.length > 0 && (
            <Card title="Money Spent" titleColor="text-yellow-700" index={cardIndex++}>
              <ul className="list-disc list-inside space-y-1 text-black">
                {currentDayEntries.moneySpent.map((item, index) => (
                  <li key={index}>
                    <span className="font-medium">{item.item}</span>: ${item.amount} ({item.category}
                    )
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {currentDayEntries.todo?.length > 0 && (
            <Card title="To-Do" titleColor="text-purple-700" index={cardIndex++}>
              <ul className="list-disc list-inside space-y-1 text-black">
                {currentDayEntries.todo.map((item, index) => (
                  <li
                    key={index}
                    className={item.status === 'Completed' ? 'line-through text-gray-500' : ''}
                  >
                    <span className="font-medium">{item.task}</span> -{' '}
                    <span
                      className={`font-semibold ${
                        item.status === 'Completed' ? 'text-green-600' : 'text-red-600'
                      }`}
                    >
                      {item.status}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {currentDayEntries.reflection && (
            <Card title="Daily Reflection" titleColor="text-gray-700" index={cardIndex++}>
              <p className="text-black italic">{currentDayEntries.reflection}</p>
            </Card>
          )}

          <Card title="Water Intake" titleColor="text-blue-700" index={cardIndex++}>
            <p className="text-black">{currentDayEntries.waterIntake || 0} ml</p>
          </Card>

          {/* No Entries Message */}
          {(!currentDayEntries.exercise || currentDayEntries.exercise.length === 0) &&
            (!currentDayEntries.work || currentDayEntries.work.length === 0) &&
            (!currentDayEntries.food || currentDayEntries.food.length === 0) &&
            (!currentDayEntries.projects || currentDayEntries.projects.length === 0) &&
            (!currentDayEntries.moneySpent || currentDayEntries.moneySpent.length === 0) &&
            (!currentDayEntries.todo || currentDayEntries.todo.length === 0) &&
            (!currentDayEntries.wealth || currentDayEntries.wealth.length === 0) &&
            !currentDayEntries.reflection &&
            currentDayEntries.waterIntake === 0 &&
            (!currentDayEntries.codeTasks || currentDayEntries.codeTasks.length === 0) && (
              <p className="text-center text-black italic">No entries for this date yet.</p>
            )}
        </div>
      )}
    </div>
  );
};

export default DailySummaryDisplay;

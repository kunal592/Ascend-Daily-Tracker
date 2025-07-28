import React from 'react';

const CategorySection = ({ title, icon, category, entries, onInputChange, onAddEntry, onDeleteEntry, fields, color, children }) => {

  // Determine if the category uses a 'task' and 'status' structure (like To-Do, Wealth, Code Tasks)
  // or if it's a general entry with an added 'status' field (like Exercise, Food)
  const isTaskCategory = ['todo', 'wealth', 'codeTasks'].includes(category);
  const isStatusTrackableEntry = ['exercise', 'food'].includes(category); // New: Exercise and Food can also be completed

  return (
    <div className={`mb-6 p-4 border border-${color}-200 rounded-lg bg-${color}-50 animate-fade-in`}>
      <h2 className={`text-xl font-semibold text-${color}-800 mb-3 flex items-center`}>
        {icon}
        {title}
      </h2>

      {/* Render entries based on their type */}
      {(isTaskCategory || isStatusTrackableEntry) ? (
        // Render for categories with status toggle (To-Do, Wealth, Code Tasks, Exercise, Food)
        entries.map((item, index) => (
          <div
            key={index}
            className={`flex flex-col sm:flex-row items-start sm:items-center gap-2 mb-3 p-3 rounded-lg shadow-sm animate-slide-in-right transition-colors duration-300 ${
              item.status === 'Completed' ? 'bg-green-100 border-green-300' : 'bg-white border-gray-200'
            }`}
          >
            {/* Input fields for the entry */}
            <div className="flex-grow grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 w-full">
              {fields.map(field => {
                // Skip status field if it's handled by toggle
                if (field.name === 'status') return null;

                return (
                  <input
                    key={field.name}
                    type={field.type}
                    placeholder={field.placeholder}
                    value={item[field.name]}
                    onChange={(e) => onInputChange(category, index, field.name, e.target.value)}
                    min={field.min}
                    max={field.max}
                    className={`shadow-sm appearance-none border rounded-lg py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline transition duration-200 ${
                      item.status === 'Completed' ? 'bg-green-50 border-green-200 text-gray-600 line-through' : ''
                    }`}
                    style={item.status === 'Completed' ? { textDecoration: 'line-through' } : {}} // Explicit strikethrough
                    disabled={item.status === 'Completed'} // Disable input if completed
                  />
                );
              })}
            </div>

            {/* Status Toggle Button */}
            <button
              onClick={() => onInputChange(category, index, 'status', item.status === 'Completed' ? 'Pending' : 'Completed')}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors duration-300 flex-shrink-0 whitespace-nowrap ${
                item.status === 'Completed'
                  ? 'bg-green-600 hover:bg-green-700 text-white shadow-md'
                  : 'bg-orange-500 hover:bg-orange-600 text-white shadow-md'
              }`}
            >
              {item.status === 'Completed' ? 'Completed' : 'Mark Complete'}
            </button>

            {/* Delete Button */}
            <button
              onClick={() => onDeleteEntry(category, index)}
              className="p-2 bg-red-400 hover:bg-red-500 text-white rounded-full shadow-md transition duration-200 ease-in-out transform hover:scale-110 flex-shrink-0"
              title="Delete Entry"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-trash-2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
            </button>
          </div>
        ))
      ) : (
        // Original rendering for categories without status toggle (Work, Projects, Money Spent, Reflection)
        entries.map((item, index) => (
          <div key={index} className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-3 p-3 bg-white rounded-lg shadow-sm items-center animate-slide-in-right">
            {fields.map(field => (
              field.type === 'select' ? (
                <select
                  key={field.name}
                  value={item[field.name]}
                  onChange={(e) => onInputChange(category, index, field.name, e.target.value)}
                  className="shadow-sm appearance-none border rounded-lg py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline transition duration-200"
                >
                  {field.options.map(option => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              ) : (
                <input
                  key={field.name}
                  type={field.type}
                  placeholder={field.placeholder}
                  value={item[field.name]}
                  onChange={(e) => onInputChange(category, index, field.name, e.target.value)}
                  min={field.min}
                  max={field.max}
                  className="shadow-sm appearance-none border rounded-lg py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline transition duration-200"
                />
              )
            ))}
            <button
              onClick={() => onDeleteEntry(category, index)}
              className="p-2 bg-red-400 hover:bg-red-500 text-white rounded-full shadow-md transition duration-200 ease-in-out transform hover:scale-110 self-center justify-self-end"
              title="Delete Entry"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-trash-2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
            </button>
          </div>
        ))
      )}

      {/* Add Entry Button - Only render if children prop is NOT provided (i.e., no custom add button) */}
      {!children && ( // Conditional rendering based on children prop
        <button
          onClick={onAddEntry}
          className={`mt-4 w-full bg-${color}-500 hover:bg-${color}-600 text-white font-bold py-2 px-4 rounded-lg shadow-md transition duration-200 ease-in-out transform hover:scale-105`}
        >
          Add {title.replace(' List', '').replace(' Ideas/Tasks', '').replace('Tasks', 'Task')}
        </button>
      )}

      {children} {/* This will render the custom add buttons for Wealth, To-Do, Code Tasks */}
    </div>
  );
};

export default CategorySection;

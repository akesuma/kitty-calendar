import { useState, useEffect } from "react";
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, addDays, isSameMonth, isSameDay } from "date-fns";
import { motion } from "framer-motion";

export default function CalendarApp() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [messages, setMessages] = useState({});

  useEffect(() => {
    fetch("/dailyMessages.json")
      .then((res) => res.json())
      .then((data) => setMessages(data));
  }, []);

  const getMessage = (date) => {
    const key = format(date, "yyyy-MM-dd");
    return messages[key] || "No message for today, but I’m still thinking of you.";
  };

  const renderHeader = () => (
    <div className="flex justify-between items-center px-4 py-2 bg-white rounded-t-xl shadow">
      <button
        onClick={() => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() - 1)))}
        className="text-blue-400 hover:text-blue-600"
      >{"<"}</button>
      <span className="text-lg font-bold text-blue-700">{format(currentDate, "MMMM yyyy")}</span>
      <button
        onClick={() => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() + 1)))}
        className="text-blue-400 hover:text-blue-600"
      >{">"}</button>
    </div>
  );

  const renderDays = () => {
    const days = [];
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    for (let day of dayNames) {
      days.push(
        <div key={day} className="text-center text-blue-600 font-semibold">
          {day}
        </div>
      );
    }
    return <div className="grid grid-cols-7 bg-white py-2">{days}</div>;
  };

  const renderCells = () => {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);
    const rows = [];
    let days = [];
    let day = startDate;

    while (day <= endDate) {
      for (let i = 0; i < 7; i++) {
        const current = day;
        days.push(
          <div
            key={day}
            onClick={() => setSelectedDate(current)}
            className={`text-center py-2 cursor-pointer text-sm rounded-lg m-1 ${isSameMonth(current, monthStart) ? "text-gray-700" : "text-gray-400"} ${isSameDay(current, new Date()) ? "bg-blue-200" : "hover:bg-blue-100"}`}
          >
            {format(current, "d")}
          </div>
        );
        day = addDays(day, 1);
      }
      rows.push(
        <div key={day} className="grid grid-cols-7">
          {days}
        </div>
      );
      days = [];
    }
    return <div className="bg-white px-2 pb-4 rounded-b-xl shadow">{rows}</div>;
  };

  return (
    <div className="min-h-screen bg-gradient-to-tr from-blue-100 to-white p-4 font-sans">
      <motion.div
        className="max-w-xl mx-auto rounded-xl overflow-hidden border-2 border-blue-200 bg-white shadow-xl"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        {renderHeader()}
        {renderDays()}
        {renderCells()}
      </motion.div>

      {selectedDate && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40"
          onClick={() => setSelectedDate(null)}
        >
          <motion.div
            className="bg-white rounded-xl p-6 max-w-md w-full shadow-lg relative border-2 border-blue-300"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="font-bold text-blue-700 text-xl mb-2">{format(selectedDate, "PPP")}</h2>
            <p className="text-gray-700 text-sm whitespace-pre-wrap">
              {getMessage(selectedDate)}
            </p>
            <button
              className="absolute top-2 right-2 text-blue-400 hover:text-blue-600"
              onClick={() => setSelectedDate(null)}
            >×</button>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}

export default function Sidebar({ currentView, setCurrentView }) {
  return (
    <div className="w-60 bg-gray-100 p-4 border-r">
      <h2 className="font-bold text-xl mb-6">☁ Cloud Drive</h2>

      <ul className="space-y-3">
        <li
          className={`cursor-pointer font-medium p-2 rounded ${
            currentView === "drive" ? "bg-blue-200" : ""
          }`}
          onClick={() => setCurrentView("drive")}
        >
          📁 My Files
        </li>

        <li
          className={`cursor-pointer p-2 rounded ${
            currentView === "recent" ? "bg-blue-200" : ""
          }`}
          onClick={() => setCurrentView("recent")}
        >
          🕒 Recent
        </li>

        <li
          className={`cursor-pointer p-2 rounded ${
            currentView === "trash" ? "bg-blue-200" : ""
          }`}
          onClick={() => setCurrentView("trash")}
        >
          🗑 Trash
        </li>
      </ul>
    </div>
  );
}

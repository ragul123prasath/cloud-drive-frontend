import Breadcrumb from "./Breadcrumb";

export default function Topbar({
  currentPath,
  setCurrentPath,
  onUploadClick,
  onCreateFolder,
  searchQuery,
  setSearchQuery
}) {
  return (
    <div className="h-14 border-b flex items-center justify-between px-4">
      <div className="font-semibold">📁 {currentPath}</div>
      {/* Search */}
      <input
        type="text"
        placeholder="Search files..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        className="border px-3 py-1 rounded w-64 focus:outline-none focus:ring"
      />
      <div className="flex gap-2">
        <button
          onClick={onCreateFolder}
          className="bg-green-600 text-white px-4 py-1 rounded"
        >
          ➕ New Folder
        </button>

        <button
          onClick={onUploadClick}
          className="bg-blue-600 text-white px-4 py-1 rounded"
        >
          ⬆ Upload
        </button>
      </div>
    </div>
  );
}


import { useState, useMemo } from "react";

export default function FileGrid({
  files,
  setCurrentFolder,
  onPreview,
  onRefresh,
}) {
  // ===============================
  // 🔍 SEARCH & SORT STATE
  // ===============================
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("date"); // date | name | size

  // ===============================
  // ⚡ FILTER & SORT (OPTIMIZED)
  // ===============================
  const filteredFiles = useMemo(() => {
    if (!Array.isArray(files)) return [];

    let result = files.filter((item) =>
      item.name.toLowerCase().includes(search.toLowerCase())
    );

    if (sortBy === "name") {
      result.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === "size") {
      result.sort((a, b) => (a.size || 0) - (b.size || 0));
    } else {
      result.sort(
        (a, b) => new Date(b.created_at) - new Date(a.created_at)
      );
    }

    return result;
  }, [files, search, sortBy]);

  // ===============================
  // 📂 OPEN ITEM
  // ===============================
  const openItem = (item) => {
    if (item.type === "folder") {
      setCurrentFolder(item.id);
    } else {
      onPreview(item);
    }
  };

  const isImage = (item) => item.mime?.startsWith("image/");

  // ===============================
  // ⬇ DOWNLOAD
  // ===============================
  const downloadFile = async (e, item) => {
    e.stopPropagation();
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(
        `http://localhost:5000/api/files/${item.id}/download`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!res.ok) throw new Error("Download failed");

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = item.name;
      document.body.appendChild(a);
      a.click();
      a.remove();

      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Download failed:", err);
      alert("Download failed");
    }
  };

  // ===============================
  // 🗑 DELETE
  // ===============================
  const deleteFile = async (e, item) => {
    e.stopPropagation();
    if (!window.confirm(`Delete "${item.name}" ?`)) return;

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:5000/api/files/${item.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error("Delete failed");

      onRefresh && onRefresh();
    } catch (err) {
      console.error("Delete failed:", err);
      alert("Delete failed");
    }
  };

  // ===============================
  // ✏️ RENAME
  // ===============================
  const renameFile = async (e, item) => {
    e.stopPropagation();
    const newName = prompt("Enter new file name:", item.name);
    if (!newName || newName === item.name) return;

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(
        `http://localhost:5000/api/files/${item.id}/rename`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ name: newName }),
        }
      );

      if (!res.ok) throw new Error("Rename failed");

      onRefresh && onRefresh();
    } catch (err) {
      console.error("Rename failed:", err);
      alert("Rename failed");
    }
  };

  // ===============================
  // 🔗 SHARE
  // ===============================
  const shareFile = async (e, item) => {
    e.stopPropagation();

    if (!item.url) {
      alert("No public link available");
      return;
    }

    try {
      await navigator.clipboard.writeText(item.url);
      alert("Share link copied to clipboard!");
    } catch {
      prompt("Copy this link:", item.url);
    }
  };

  return (
    <div className="p-4">
      {/* 🔍 SEARCH & SORT BAR */}
      <div className="flex gap-4 mb-4">
        <input
          type="text"
          placeholder="Search files..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border p-2 rounded w-full"
        />

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="border p-2 rounded"
        >
          <option value="date">Sort by Date</option>
          <option value="name">Sort by Name</option>
          <option value="size">Sort by Size</option>
        </select>
      </div>

      {/* 📁 FILE GRID */}
      <div className="grid grid-cols-5 gap-4">
        {filteredFiles.map((item) => (
          <div
            key={item.id}
            onClick={() => openItem(item)}
            className="border p-3 rounded cursor-pointer hover:bg-gray-100 text-center relative group"
          >
            {/* ⬇ Download */}
            {item.type === "file" && (
              <button
                onClick={(e) => downloadFile(e, item)}
                className="absolute top-2 right-2 text-xs bg-blue-600 text-white px-2 py-1 rounded hover:bg-blue-700 z-10 opacity-0 group-hover:opacity-100"
              >
                ⬇
              </button>
            )}

            {/* 🗑 Delete */}
            {item.type === "file" && (
              <button
                onClick={(e) => deleteFile(e, item)}
                className="absolute top-2 left-2 text-xs bg-red-600 text-white px-2 py-1 rounded hover:bg-red-700 z-10 opacity-0 group-hover:opacity-100"
              >
                🗑
              </button>
            )}

            {/* ✏️ Rename */}
            {item.type === "file" && (
              <button
                onClick={(e) => renameFile(e, item)}
                className="absolute bottom-2 right-2 text-xs bg-yellow-500 text-white px-2 py-1 rounded hover:bg-yellow-600 z-10 opacity-0 group-hover:opacity-100"
              >
                ✏️
              </button>
            )}

            {/* 🔗 Share */}
            {item.type === "file" && (
              <button
                onClick={(e) => shareFile(e, item)}
                className="absolute bottom-2 left-2 text-xs bg-green-600 text-white px-2 py-1 rounded hover:bg-green-700 z-10 opacity-0 group-hover:opacity-100"
              >
                🔗
              </button>
            )}

            {/* Thumbnail */}
            <div className="w-full h-32 flex items-center justify-center overflow-hidden bg-gray-50 rounded">
              {item.type === "file" && isImage(item) ? (
                <img
                  src={item.url}
                  alt={item.name}
                  className="max-h-full max-w-full object-contain"
                  onError={(e) => {
                    e.target.style.display = "none";
                  }}
                />
              ) : (
                <div className="text-4xl">
                  {item.type === "folder"
                    ? "📁"
                    : item.mime?.includes("pdf")
                    ? "📕"
                    : "📄"}
                </div>
              )}
            </div>

            {/* Name */}
            <div className="mt-2 text-sm truncate" title={item.name}>
              {item.name}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

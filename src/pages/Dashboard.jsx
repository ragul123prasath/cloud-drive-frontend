import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import FileGrid from "../components/FileGrid";
import UploadModal from "../components/UploadModal";
import FilePreview from "../components/FilePreview";

export default function Dashboard() {
  const [files, setFiles] = useState([]);
  const [currentFolder, setCurrentFolder] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [showUpload, setShowUpload] = useState(false);
  const [previewFile, setPreviewFile] = useState(null);

  // 🔁 drive | recent | trash
  const [currentView, setCurrentView] = useState("drive");

  // ===============================
  // 📂 FETCH FILES
  // ===============================
  const fetchFiles = async () => {
    try {
      const token = localStorage.getItem("token");

      let url = "http://localhost:5000/api/files";

      // 🗑 TRASH VIEW
      if (currentView === "trash") {
        url = "http://localhost:5000/api/files/trash";
      }
      // 🕒 RECENT VIEW
      else if (currentView === "recent") {
        url = "http://localhost:5000/api/files?recent=true";
      }
      // 📁 DRIVE VIEW (FOLDER)
      else {
        if (currentFolder) {
          url = `http://localhost:5000/api/files?folderId=${currentFolder}`;
        }
      }

      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      setFiles(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to fetch files", err);
      setFiles([]);
    }
  };

  // Reload when folder or view changes
  useEffect(() => {
    fetchFiles();
  }, [currentFolder, currentView]);

  // ===============================
  // 📁 CREATE FOLDER
  // ===============================
  const createFolder = async () => {
    const name = prompt("Enter folder name:");
    if (!name) return;

    try {
      const token = localStorage.getItem("token");

      const res = await fetch("http://localhost:5000/api/files/folder", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name,
          parentId: currentFolder,
        }),
      });

      if (!res.ok) throw new Error("Create folder failed");

      fetchFiles();
    } catch (err) {
      console.error("Create folder failed", err);
      alert("Failed to create folder");
    }
  };

  // ===============================
  // 🔍 SEARCH FILTER
  // ===============================
  const filteredFiles = files.filter((item) =>
    item.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex h-screen">
      {/* SIDEBAR */}
      <Sidebar
        currentView={currentView}
        setCurrentView={(view) => {
          setCurrentView(view);
          setCurrentFolder(null); // reset folder when switching views
        }}
      />

      <div className="flex-1 flex flex-col">
        {/* TOPBAR */}
        <Topbar
          onUploadClick={() => setShowUpload(true)}
          onCreateFolder={createFolder}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
        />

        {/* FILE GRID */}
        <FileGrid
          files={filteredFiles}
          setCurrentFolder={setCurrentFolder}
          onPreview={(file) => setPreviewFile(file)}
          onRefresh={fetchFiles}
          view={currentView}
        />
      </div>

      {/* Upload Modal */}
      {showUpload && currentView === "drive" && (
        <UploadModal
          currentFolder={currentFolder}
          onClose={() => setShowUpload(false)}
          onUploaded={() => fetchFiles()}
        />
      )}

      {/* Preview Modal */}
      {previewFile && (
        <FilePreview file={previewFile} onClose={() => setPreviewFile(null)} />
      )}
    </div>
  );
}

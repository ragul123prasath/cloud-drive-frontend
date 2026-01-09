import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import axios from "axios";

export default function UploadModal({ onClose, onUploaded, currentFolder }) {
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("");

  const onDrop = useCallback(
    async (acceptedFiles) => {
      const file = acceptedFiles[0];
      if (!file) return;

      const formData = new FormData();
      formData.append("file", file);

      // ✅ Send folderId if inside a folder
      if (currentFolder) {
        formData.append("folderId", currentFolder);
      }

      try {
        setStatus("Uploading...");
        setProgress(0);

        const res = await axios.post(
          "http://localhost:5000/api/files/upload",
          formData,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
              // ❗ DO NOT SET Content-Type manually for FormData
            },
            onUploadProgress: (e) => {
              if (e.total) {
                const percent = Math.round((e.loaded * 100) / e.total);
                setProgress(percent);
              }
            },
          }
        );

        console.log("UPLOAD SUCCESS:", res.data);

        setStatus("✅ Upload successful");

        setTimeout(() => {
          onUploaded();
          onClose();
        }, 500);
      } catch (err) {
        console.error("UPLOAD ERROR:", err.response?.data || err.message);
        setStatus("❌ Upload failed");
      }
    },
    [currentFolder, onUploaded, onClose]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: false,
  });

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded w-96 shadow-lg">
        <h2 className="text-xl font-bold mb-4">Upload File</h2>

        <div
          {...getRootProps()}
          className="border-2 border-dashed p-6 text-center cursor-pointer rounded"
        >
          <input {...getInputProps()} />
          {isDragActive ? "Drop file here..." : "Drag & drop file or click"}
        </div>

        {progress > 0 && (
          <div className="mt-4">
            <div className="h-2 bg-gray-200 rounded">
              <div
                className="h-2 bg-blue-600 rounded"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-sm mt-1">{progress}%</p>
          </div>
        )}

        {status && <p className="mt-3">{status}</p>}

        <button onClick={onClose} className="mt-4 text-red-600">
          Close
        </button>
      </div>
    </div>
  );
}

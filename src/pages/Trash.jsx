import { useEffect, useState } from "react";

export default function Trash() {
  const [files, setFiles] = useState([]);

  const loadTrash = async () => {
    const res = await fetch("http://localhost:5000/api/files/trash", {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    });
    const data = await res.json();
    setFiles(data);
  };

  useEffect(() => {
    loadTrash();
  }, []);

  const restore = async (id) => {
    await fetch(`http://localhost:5000/api/files/${id}/restore`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    });
    loadTrash();
  };

  const destroy = async (id) => {
    if (!confirm("Delete permanently?")) return;

    await fetch(`http://localhost:5000/api/files/${id}/permanent`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    });
    loadTrash();
  };

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">🗑 Trash</h2>

      {files.map((f) => (
        <div key={f.id} className="border p-2 flex justify-between mb-2">
          <span>{f.name}</span>
          <div className="flex gap-2">
            <button onClick={() => restore(f.id)}>♻ Restore</button>
            <button onClick={() => destroy(f.id)}>❌ Delete</button>
          </div>
        </div>
      ))}
    </div>
  );
}

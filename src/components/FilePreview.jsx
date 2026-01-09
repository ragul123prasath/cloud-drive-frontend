export default function FilePreview({ file, onClose }) {
  if (!file) return null;

  const isImage = file.mime?.startsWith("image/");
  const isPdf = file.mime === "application/pdf";
  const isText = file.mime?.startsWith("text/");

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white w-[90%] h-[90%] rounded shadow relative flex flex-col">

        {/* Header */}
        <div className="p-3 border-b flex justify-between items-center">
          <div className="font-semibold truncate">{file.name}</div>
          <button
            onClick={onClose}
            className="text-red-500 font-semibold hover:text-red-700"
          >
            Close
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto flex items-center justify-center p-4">

          {/* IMAGE */}
          {isImage && (
            <img
              src={file.url}
              alt={file.name}
              className="max-w-full max-h-full object-contain"
            />
          )}

          {/* PDF */}
          {isPdf && (
            <iframe
              src={file.url}
              title={file.name}
              className="w-full h-full border"
            />
          )}

          {/* TEXT */}
          {isText && (
            <iframe
              src={file.url}
              title={file.name}
              className="w-full h-full border"
            />
          )}

          {/* FALLBACK */}
          {!isImage && !isPdf && !isText && (
            <div className="text-gray-500">
              No preview available for this file type.
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

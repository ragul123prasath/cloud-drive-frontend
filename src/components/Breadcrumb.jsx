export default function Breadcrumb({ currentPath, setCurrentPath }) {
  const parts = currentPath.split("/").filter(Boolean);

  return (
    <div className="flex items-center space-x-2">
      <span
        className="cursor-pointer text-blue-600"
        onClick={() => setCurrentPath("/")}
      >
        My Drive
      </span>

      {parts.map((part, index) => {
        const path = "/" + parts.slice(0, index + 1).join("/");

        return (
          <span key={index}>
            /{" "}
            <span
              className="cursor-pointer text-blue-600"
              onClick={() => setCurrentPath(path)}
            >
              {part}
            </span>
          </span>
        );
      })}
    </div>
  );
}

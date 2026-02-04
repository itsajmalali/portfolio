import { useNavigate } from "react-router-dom";

export default function PageNav() {
  const navigate = useNavigate();

  return (
    <div className="mb-12 flex items-center gap-4 text-sm">
      {/* Back */}
      <button
        onClick={() => navigate(-1)}
        className="text-gray-600 hover:text-black transition"
      >
        ← Back
      </button>

      <span className="text-gray-300">/</span>

      {/* Home */}
      <button
        onClick={() => navigate("/")}
        className="text-gray-600 hover:text-black transition"
      >
        Home
      </button>
    </div>
  );
}

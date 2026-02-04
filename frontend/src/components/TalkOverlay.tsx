import {
  Instagram,
  Linkedin,
  Mail,
  Twitter,
  MessageCircle,
  X,
} from "lucide-react";

type Props = {
  open: boolean;
  onClose: () => void;
};

const options = [
  {
    name: "Instagram",
    icon: Instagram,
    link: "https://instagram.com/yourusername",
    hint: "Casual & quick",
  },
  {
    name: "LinkedIn",
    icon: Linkedin,
    link: "https://linkedin.com/in/yourusername",
    hint: "Professional",
  },
  {
    name: "Twitter (X)",
    icon: Twitter,
    link: "https://twitter.com/yourusername",
    hint: "Ideas & thoughts",
  },
  {
    name: "Email",
    icon: Mail,
    link: "mailto:youremail@example.com",
    hint: "Long-form",
  },
];

export default function TalkOverlay({ open, onClose }: Props) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-black/70 backdrop-blur-md"
      />

      {/* Panel */}
      <div className="relative z-10 w-full max-w-md rounded-2xl bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium text-gray-900">
            Let’s talk
          </h2>
          <button onClick={onClose}>
            <X />
          </button>
        </div>

        <p className="mt-2 text-sm text-gray-600">
          Choose how you’d like to reach me.
        </p>

        <div className="mt-6 space-y-3">
          {options.map((opt) => {
            const Icon = opt.icon;

            return (
              <a
                key={opt.name}
                href={opt.link}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-4 rounded-xl border border-gray-200 p-4 hover:border-black transition"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 group-hover:bg-black group-hover:text-white transition">
                  <Icon size={18} />
                </div>

                <div>
                  <p className="font-medium text-gray-900">
                    {opt.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {opt.hint}
                  </p>
                </div>
              </a>
            );
          })}
        </div>

        <div className="mt-6 flex items-center gap-2 text-xs text-gray-500">
          <MessageCircle size={14} />
          <span>No pressure — just a conversation.</span>
        </div>
      </div>
    </div>
  );
}

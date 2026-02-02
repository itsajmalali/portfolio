// import { User, Folder, Mail, FileText } from "lucide-react";

// export default function ActionRail() {
//   return (
//     <aside className="absolute right-6 top-1/2 z-10 hidden -translate-y-1/2 md:flex flex-col items-center gap-6">
//       <ActionItem icon={<User size={18} />} label="About Me" href="/about" />
//       <ActionItem icon={<Folder size={18} />} label="Projects" href="#projects" />
//       <ActionItem icon={<Mail size={18} />} label="Connect" href="#contact" />
//       <ActionItem
//         icon={<FileText size={18} />}
//         label="Resume"
//         href="/resume.pdf"
//         external
//       />
//     </aside>
//   );
// }

// type ActionItemProps = {
//   icon: React.ReactNode;
//   label: string;
//   href: string;
//   external?: boolean;
// };

// function ActionItem({ icon, label, href, external }: ActionItemProps) {
//   return (
//     <a
//       href={href}
//       target={external ? "_blank" : undefined}
//       rel={external ? "noopener noreferrer" : undefined}
//       className="
//         group relative flex h-11 w-11 items-center justify-center
//         rounded-full border border-white/20
//         bg-white/10 text-white backdrop-blur
//         transition-all duration-300 ease-out
//         hover:-translate-y-1 hover:scale-105
//         hover:bg-white/20 hover:shadow-[0_0_20px_rgba(255,255,255,0.25)]
//         active:scale-95
//       "
//     >
//       {/* Icon */}
//       <div className="transition-transform duration-300 group-hover:rotate-3">
//         {icon}
//       </div>

//       {/* Tooltip */}
//       <span
//         className="
//           pointer-events-none absolute right-14
//           translate-x-2 opacity-0
//           rounded-md bg-black/70 px-2 py-1
//           text-xs text-white backdrop-blur
//           transition-all duration-300
//           group-hover:translate-x-0 group-hover:opacity-100
//         "
//       >
//         {label}
//       </span>
//     </a>
//   );
// }


import { User, Folder, Mail, FileText } from "lucide-react";
import { Link } from "react-router-dom";

export default function ActionRail() {
  return (
    <aside className="absolute right-6 top-1/2 z-10 hidden -translate-y-1/2 md:flex flex-col items-center gap-6">
      <ActionItem icon={<User size={18} />} label="About Me" to="/about" />
      <ActionItem icon={<Folder size={18} />} label="Projects" to="/projects" />
      <ActionItem icon={<Mail size={18} />} label="Connect" to="/contact" />
      <ActionItem
        icon={<FileText size={18} />}
        label="Resume"
        href="/resume.pdf"
        external
      />
    </aside>
  );
}

type ActionItemProps = {
  icon: React.ReactNode;
  label: string;
  to?: string;
  href?: string;
  external?: boolean;
};

function ActionItem({ icon, label, to, href, external }: ActionItemProps) {
  const baseClass = `
    group relative flex h-11 w-11 items-center justify-center
    rounded-full border border-white/20 bg-white/10
    text-white backdrop-blur transition-all duration-300
    hover:-translate-y-1 hover:scale-105 hover:bg-white/20
  `;

  if (to) {
    return (
      <Link to={to} className={baseClass}>
        {icon}
        <Tooltip label={label} />
      </Link>
    );
  }

  return (
    <a
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      className={baseClass}
    >
      {icon}
      <Tooltip label={label} />
    </a>
  );
}

function Tooltip({ label }: { label: string }) {
  return (
    <span className="pointer-events-none absolute right-14 translate-x-2 opacity-0 rounded-md bg-black/70 px-2 py-1 text-xs text-white backdrop-blur transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100">
      {label}
    </span>
  );
}

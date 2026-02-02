// import { useState } from "react";
// import { User, Folder, Mail, FileText, Plus } from "lucide-react";

// export default function MobileActionCluster() {
//   const [open, setOpen] = useState(false);

//   return (
//     <>
//       {/* Blur + lock background */}
//       <div
//         onClick={() => setOpen(false)}
//         className={`fixed inset-0 z-20 transition ${
//           open
//             ? "visible bg-black/60 backdrop-blur-md"
//             : "invisible bg-transparent"
//         }`}
//       />

//       {/* Action cluster */}
//       <div className="absolute right-4 top-4 z-30 md:hidden">
//         {/* Expanding actions */}
//         <div className="relative flex flex-col items-center gap-4">
//           <ActionItem
//             open={open}
//             index={3}
//             icon={<User size={18} />}
//             label="About"
//             href="#about"
//             onSelect={() => setOpen(false)}
//           />
//           <ActionItem
//             open={open}
//             index={2}
//             icon={<Folder size={18} />}
//             label="Projects"
//             href="#projects"
//             onSelect={() => setOpen(false)}
//           />
//           <ActionItem
//             open={open}
//             index={1}
//             icon={<Mail size={18} />}
//             label="Connect"
//             href="#contact"
//             onSelect={() => setOpen(false)}
//           />
//           <ActionItem
//             open={open}
//             index={0}
//             icon={<FileText size={18} />}
//             label="Resume"
//             href="/resume.pdf"
//             external
//             onSelect={() => setOpen(false)}
//           />

//           {/* Origin button */}
//           <button
//             onClick={() => setOpen((v) => !v)}
//             className="
//               flex h-12 w-12 items-center justify-center
//               rounded-full bg-white text-black
//               shadow-lg transition-transform
//               active:scale-90
//             "
//           >
//             <Plus
//               className={`transition-transform duration-300 ${
//                 open ? "rotate-45" : "rotate-0"
//               }`}
//             />
//           </button>
//         </div>
//       </div>
//     </>
//   );
// }

// /* ------------------ */
// /* Action Item */
// /* ------------------ */

// type ActionItemProps = {
//   open: boolean;
//   index: number;
//   icon: React.ReactNode;
//   label: string;
//   href: string;
//   external?: boolean;
//   onSelect: () => void;
// };

// function ActionItem({
//   open,
//   index,
//   icon,
//   href,
//   external,
//   onSelect,
// }: ActionItemProps) {
//   return (
//     <a
//       href={href}
//       target={external ? "_blank" : undefined}
//       rel={external ? "noopener noreferrer" : undefined}
//       onClick={onSelect}
//       className={`
//         flex h-10 w-10 items-center justify-center
//         rounded-full bg-white/90 text-black
//         shadow-md
//         transition-all duration-300 ease-out
//         ${open ? "opacity-100 scale-100" : "opacity-0 scale-75"}
//       `}
//       style={{
//         transitionDelay: open ? `${index * 60}ms` : "0ms",
//       }}
//     >
//       {icon}
//     </a>
//   );
// }



import { useState } from "react";
import type { ReactNode } from "react";
import { User, Folder, Mail, FileText, Plus } from "lucide-react";

export default function MobileActionCluster() {
  const [open, setOpen] = useState<boolean>(false);

  return (
    <>
      {/* Blur + lock background */}
      <div
        onClick={() => setOpen(false)}
        className={`fixed inset-0 z-20 transition-all duration-300 ${
          open
            ? "visible bg-black/60 backdrop-blur-md"
            : "invisible bg-transparent"
        }`}
      />

      {/* Action cluster – TOP RIGHT */}
      <div className="fixed right-4 top-4 z-30 md:hidden">
        <div className="relative h-12 w-12">
          {/* Actions */}
          <ActionItem
            open={open}
            index={1}
            icon={<User size={18} />}
            href="/about"
            onSelect={() => setOpen(false)}
          />
          <ActionItem
            open={open}
            index={2}
            icon={<Folder size={18} />}
            href="/projects"
            onSelect={() => setOpen(false)}
          />
          <ActionItem
            open={open}
            index={3}
            icon={<Mail size={18} />}
            href="/contact"
            onSelect={() => setOpen(false)}
          />
          <ActionItem
            open={open}
            index={4}
            icon={<FileText size={18} />}
            href="/resume.pdf"
            external
            onSelect={() => setOpen(false)}
          />

          {/* Origin (+) button */}
          <button
            onClick={() => setOpen((v) => !v)}
            className="
              absolute top-0 right-0
              flex h-12 w-12 items-center justify-center
              rounded-full bg-white text-black
              shadow-lg
              transition-transform active:scale-90
            "
          >
            <Plus
              className={`transition-transform duration-300 ${
                open ? "rotate-45" : ""
              }`}
            />
          </button>
        </div>
      </div>
    </>
  );
}

/* ------------------ */
/* Action Item */
/* ------------------ */

type ActionItemProps = {
  open: boolean;
  index: number;
  icon: ReactNode;
  href: string;
  external?: boolean;
  onSelect: () => void;
};

function ActionItem({
  open,
  index,
  icon,
  href,
  external,
  onSelect,
}: ActionItemProps) {
  return (
    <a
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      onClick={onSelect}
      className="
        absolute top-0 right-0
        flex h-10 w-10 items-center justify-center
        rounded-full bg-white/90 text-black
        shadow-md
        transition-all duration-300 ease-out
      "
      style={{
        transform: open
          ? `translateY(${index * 56}px)`
          : "translateY(0px) scale(0.75)",
        opacity: open ? 1 : 0,
        pointerEvents: open ? "auto" : "none",
        transitionDelay: open ? `${index * 60}ms` : "0ms",
      }}
    >
      {icon}
    </a>
  );
}

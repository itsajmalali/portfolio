// export default function Footer() {
//   return (
//     <div className="absolute bottom-6 left-0 right-0 z-10">
//       <div className="mx-auto max-w-7xl px-6 flex flex-col items-center gap-3 text-center text-white/60 text-xs md:flex-row md:justify-between">
        
//         {/* Left: credits */}
//         <p>
//           © 2026 Ajmal — Computer Science Engineer
//         </p>

//         {/* Center: tech stack */}
//         <p className="hidden md:block">
//           Built with React • TypeScript • Tailwind CSS
//         </p>

//         {/* Right: location / status */}
//         <p>
//           India
//         </p>

//       </div>
//     </div>
//   );
// }



import { Github, Linkedin, Instagram, Mail } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t bg-white">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="flex flex-col gap-10 md:flex-row md:justify-between">
          {/* Left section */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold tracking-tight">
              Ajmal
            </h2>

            <p className="max-w-sm text-sm text-gray-600">
              I enjoy building clean interfaces, exploring new tech,
              and creating things that feel good to use.
            </p>

            {/* Social links */}
            <div className="flex items-center gap-4 pt-2">
              <a
                href="https://github.com/yourusername"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-600 hover:text-black transition"
              >
                <Github size={18} />
              </a>

              <a
                href="https://linkedin.com/in/yourusername"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-600 hover:text-black transition"
              >
                <Linkedin size={18} />
              </a>

              <a
                href="https://instagram.com/yourusername"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-600 hover:text-black transition"
              >
                <Instagram size={18} />
              </a>

              <a
                href="mailto:youremail@example.com"
                className="text-gray-600 hover:text-black transition"
              >
                <Mail size={18} />
              </a>
            </div>
          </div>

          {/* Right section */}
          <div className="grid grid-cols-2 gap-8 text-sm sm:grid-cols-3">
            <div className="space-y-3">
              <h3 className="font-medium text-gray-900">Navigation</h3>
              <ul className="space-y-2 text-gray-600">
                <li><a href="#about" className="hover:text-black">About</a></li>
                <li><a href="#projects" className="hover:text-black">Projects</a></li>
                <li><a href="#contact" className="hover:text-black">Contact</a></li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="font-medium text-gray-900">Resources</h3>
              <ul className="space-y-2 text-gray-600">
                <li>
                  <a href="/resume.pdf" className="hover:text-black">
                    Resume
                  </a>
                </li>
                <li><a href="#" className="hover:text-black">Blog</a></li>
                <li><a href="#" className="hover:text-black">Uses</a></li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="font-medium text-gray-900">Other</h3>
              <ul className="space-y-2 text-gray-600">
                <li><a href="#" className="hover:text-black">Privacy</a></li>
                <li><a href="#" className="hover:text-black">Terms</a></li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 border-t pt-6 text-xs text-gray-500 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Ajmal. All rights reserved.</p>
          <p>Built with React & Tailwind CSS</p>
        </div>
      </div>
    </footer>
  );
}

// import ActionRail from "./ActionRail";
// import MobileActionRail from "./MobileActionRail";

// export default function Hero() {
//   return (
//     <section
//       id="home"
//       className="relative min-h-screen flex items-center justify-center text-white"
//     >
//       <ActionRail />
//       <MobileActionRail />
//       {/* Background */}
//       <div
//         className="absolute inset-0 bg-cover bg-center"
//         style={{
//           backgroundImage: "url('images/bg.jpg')",
//         }}
//       />

//       {/* Overlay */}
//       <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/30 to-black/70" />

//       {/* Content */}
//       <div className="relative z-10 text-center px-6 max-w-4xl">
//         <h1 className="font-serif text-4xl md:text-6xl leading-tight">
//           To be born again,
//           <br />
//           One must first die.
//         </h1>

//         <p className="mt-6 text-white/80">
//           To create an enduring order, one must first go through horrendous
//           chaos.
//         </p>

//         <button className="mt-10 rounded-full bg-white px-8 py-3 text-sm font-medium text-black hover:bg-white/90 transition">
//           Talk to Me
//         </button>
//       </div>
//     </section>
//   );
// }

import { useState } from "react";
import ActionRail from "../components/ActionRail";
import MobileActionRail from "../components/MobileActionRail";
import TalkOverlay from "../components/TalkOverlay";

export default function Home() {
  const [talkOpen, setTalkOpen] = useState(false);

  return (
    <section className="relative min-h-screen flex items-center justify-center">
      <ActionRail />
      <MobileActionRail />

      <TalkOverlay
        open={talkOpen}
        onClose={() => setTalkOpen(false)}
      />

      {/* Content */}
      <div className="text-center px-6 max-w-4xl">
        <h1 className="font-serif text-4xl md:text-6xl leading-tight animate-fade-in">
          To be born again,
          <br />
          One must first die.
        </h1>

        <p className="mt-6 text-white/80 animate-fade-in-10s">
          To create an enduring order, one must first go through horrendous chaos.
        </p>

        <button
          onClick={() => setTalkOpen(true)}
          className="
  mt-10 rounded-full bg-white px-8 py-3 text-sm font-medium text-black
  transition-all duration-200
  hover:bg-white/90 hover:-translate-y-0.5
  active:translate-y-0 active:scale-[0.98] animate-fade-in-10s
"
        >
          Talk to Me
        </button>
      </div>
    </section>
  );
}

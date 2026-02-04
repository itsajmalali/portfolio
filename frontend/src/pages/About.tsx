// import PageNav from "../components/PageNav";
// import Footer from "../components/Footer";

// export default function About() {
//   return (
//     <main className="bg-white">
//       <section className="mx-auto max-w-4xl px-6 py-24">
//         <PageNav />
//         <h1 className="text-3xl font-semibold tracking-tight text-gray-900 sm:text-4xl">
//           About Me
//         </h1>

//         <div className="mt-8 space-y-6 text-gray-600 leading-relaxed">
//           <p>
//             I’m Ajmal, a Computer Science Engineering student with a
//             strong interest in frontend development and UI design.
//           </p>

//           <p>
//             I enjoy working with React, TypeScript, and Tailwind CSS to
//             create interfaces that are clean, responsive, and easy to
//             use. I care about details, structure, and maintainability.
//           </p>

//           <p>
//             Outside of coding, I like exploring new technologies,
//             refining my design taste, and learning how good products
//             are built.
//           </p>
//         </div>
//       </section>
//       <Footer />
//     </main>
//   );
// }

import PageNav from "../components/PageNav";
import Footer from "../components/Footer";
import PageTransition from "../components/PageTransition";

export default function About() {
  return (
    <PageTransition>
    <main className="bg-white">
      {/* Header / Profile section */}
      <section className="relative">
        {/* Background image */}
        <div
          className="h-56 w-full bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=2400')",
          }}
        />

        {/* Profile card */}
        <div className="mx-auto max-w-4xl px-6">
          <div className="-mt-20 flex items-end gap-6">
            {/* Profile image */}
            <img
              src="/profile.jpg"
              alt="Ajmal"
              className="h-36 w-36 rounded-full border-4 border-white object-cover"
            />

            {/* Name & role */}
            <div className="pb-4">
              <h1 className="text-3xl font-semibold tracking-tight text-gray-900">
                Ajmal
              </h1>
              <p className="text-sm text-gray-600">
                Computer Science Engineer • Frontend Developer
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="mx-auto max-w-4xl px-6 py-20">
        <PageNav />

        {/* Description */}
        <div className="space-y-6 text-gray-600 leading-relaxed">
          <p>
            I’m Ajmal, a Computer Science Engineering student with a strong
            interest in frontend development and thoughtful UI design.
          </p>

          <p>
            I enjoy working with React, TypeScript, and Tailwind CSS to
            build interfaces that feel clean, responsive, and intuitive.
            I focus on clarity, maintainability, and user experience.
          </p>

          <p>
            Outside of coding, I like exploring new technologies,
            refining my design taste, and learning how well-crafted
            products are built.
          </p>
        </div>

        {/* Extra idea: Quick facts */}
        <div className="mt-12 grid gap-6 border-t pt-8 sm:grid-cols-3">
          <div>
            <p className="text-xs uppercase tracking-wide text-gray-500">
              Focus
            </p>
            <p className="mt-1 text-sm text-gray-900">
              Frontend Engineering
            </p>
          </div>

          <div>
            <p className="text-xs uppercase tracking-wide text-gray-500">
              Tech Stack
            </p>
            <p className="mt-1 text-sm text-gray-900">
              React, TypeScript, Tailwind
            </p>
          </div>

          <div>
            <p className="text-xs uppercase tracking-wide text-gray-500">
              Location
            </p>
            <p className="mt-1 text-sm text-gray-900">
              India
            </p>
          </div>
        </div>
      </section>

      <Footer />
    </main>
    </PageTransition>
  );
}

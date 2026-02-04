import {
  Instagram,
  Facebook,
  Linkedin,
  Twitter,
  Github,
  Mail,
  MessageCircle,
} from "lucide-react";
import PageNav from "../components/PageNav";
import Footer from "../components/Footer";
import PageTransition from "../components/PageTransition";

const socials = [
  {
    name: "Instagram",
    icon: Instagram,
    link: "https://instagram.com/yourusername",
    handle: "@yourusername",
    rotate: "group-hover:rotate-[1.5deg]",
  },
  {
    name: "LinkedIn",
    icon: Linkedin,
    link: "https://linkedin.com/in/yourusername",
    handle: "Ajmal",
    rotate: "group-hover:-rotate-[1deg]",
  },
  {
    name: "Twitter (X)",
    icon: Twitter,
    link: "https://twitter.com/yourusername",
    handle: "@yourusername",
    rotate: "group-hover:rotate-[2deg]",
  },
  {
    name: "Facebook",
    icon: Facebook,
    link: "https://facebook.com/yourusername",
    handle: "Ajmal",
    rotate: "group-hover:-rotate-[1.5deg]",
  },
  {
    name: "GitHub",
    icon: Github,
    link: "https://github.com/yourusername",
    handle: "yourusername",
    rotate: "group-hover:rotate-[1deg]",
  },
  {
    name: "Email",
    icon: Mail,
    link: "mailto:youremail@example.com",
    handle: "youremail@example.com",
    rotate: "group-hover:-rotate-[0.8deg]",
  },
];

export default function Contact() {
  return (
    <PageTransition>
    <main className="bg-white">
      <section className="mx-auto max-w-5xl px-6 py-24">
        <PageNav />

        <h1 className="text-3xl font-semibold tracking-tight text-gray-900 sm:text-4xl">
          Let’s connect
        </h1>

        <p className="mt-4 max-w-2xl text-gray-600">
          Pick a platform you’re comfortable with. I’m always open to
          conversations, collaborations, or just a friendly hello.
        </p>

        {/* Social cards */}
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {socials.map((social) => {
            const Icon = social.icon;

            return (
              <a
                key={social.name}
                href={social.link}
                target="_blank"
                rel="noopener noreferrer"
                className={`
    group rounded-xl border border-gray-200 p-6
    transition-transform duration-300 ease-out
    hover:-translate-y-1 hover:border-black
    ${social.rotate}
  `}
              >
                <div className="flex items-center gap-4">
                  <div
                    className="
                      flex h-12 w-12 items-center justify-center
                      rounded-full bg-gray-100 text-gray-700
                      transition group-hover:bg-black group-hover:text-white
                    "
                  >
                    <Icon size={20} />
                  </div>

                  <div>
                    <p className="font-medium text-gray-900">{social.name}</p>
                    <p className="text-sm text-gray-600">{social.handle}</p>
                  </div>
                </div>
              </a>
            );
          })}
        </div>

        {/* Fun closing line */}
        <div className="mt-16 flex items-center gap-3 text-sm text-gray-500">
          <MessageCircle size={16} />
          <p>Replies might be fast — coffee dependent ☕</p>
        </div>
      </section>

      <Footer />
    </main>
    </PageTransition>
  );
}

export default function Contact() {
  return (
    <main className="bg-white">
      <section className="mx-auto max-w-3xl px-6 py-24">
        <h1 className="text-3xl font-semibold tracking-tight text-gray-900 sm:text-4xl">
          Contact
        </h1>

        <p className="mt-6 text-gray-600">
          If you’d like to talk about a project, opportunity, or just
          say hello, feel free to reach out.
        </p>

        <div className="mt-10 space-y-4 text-sm">
          <p>
            <span className="font-medium text-gray-900">Email:</span>{" "}
            <a
              href="mailto:youremail@example.com"
              className="text-gray-600 hover:text-black transition"
            >
              youremail@example.com
            </a>
          </p>

          <p>
            <span className="font-medium text-gray-900">Location:</span>{" "}
            India
          </p>
        </div>
      </section>
    </main>
  );
}

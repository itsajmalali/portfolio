import PageNav from "../components/PageNav";
import Footer from "../components/Footer";
import PageTransition from "../components/PageTransition";

export default function Now() {
  return (
    <PageTransition>
      <main className="bg-white">
        <section className="mx-auto max-w-3xl px-6 py-24">
          <PageNav />

          <h1 className="text-3xl font-semibold tracking-tight text-gray-900 sm:text-4xl">
            Now
          </h1>

          <p className="mt-6 text-gray-600 leading-relaxed">
            This page is a snapshot of what I’m currently focused on.
            It changes as my interests and priorities evolve.
          </p>

          {/* Currently */}
          <div className="mt-12 space-y-8">
            <section>
              <h2 className="font-medium text-gray-900">
                Currently learning
              </h2>
              <ul className="mt-3 space-y-2 text-gray-600">
                <li>• Advanced React patterns and state management</li>
                <li>• UI motion and micro-interactions</li>
                <li>• Writing cleaner, more maintainable TypeScript</li>
              </ul>
            </section>

            <section>
              <h2 className="font-medium text-gray-900">
                Currently building
              </h2>
              <ul className="mt-3 space-y-2 text-gray-600">
                <li>• A cinematic personal portfolio</li>
                <li>• Small UI components and layout experiments</li>
                <li>• Visual-first project case studies</li>
              </ul>
            </section>

            <section>
              <h2 className="font-medium text-gray-900">
                Currently exploring
              </h2>
              <ul className="mt-3 space-y-2 text-gray-600">
                <li>• Product design thinking</li>
                <li>• How great products balance simplicity and power</li>
                <li>• Ways to make interfaces feel more human</li>
              </ul>
            </section>
          </div>

          {/* Timestamp */}
          <p className="mt-16 text-xs text-gray-500">
            Last updated: February 2026
          </p>

          {/* Soft CTA */}
          <div className="mt-10 border-t pt-8">
            <p className="text-sm text-gray-600">
              If any of this resonates with you, feel free to reach out.
            </p>
          </div>
        </section>

        <Footer />
      </main>
    </PageTransition>
  );
}

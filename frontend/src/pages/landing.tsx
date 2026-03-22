import { useState } from "react";
import { Link } from "react-router";
import Navbar from "../components/common/navbar";
import Footer from "../components/common/footer";

export default function Landing() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const faqs = [
    {
      question: "Is this similar to Jira?",
      answer:
        "Yes — it provides a simplified Jira-like experience focused on Kanban workflows and issue tracking.",
    },
    {
      question: "Can I use this with a team?",
      answer: "Absolutely. Invite teammates and collaborate on tasks.",
    },
    {
      question: "Is it free?",
      answer: "Yes. You can start managing projects immediately.",
    },
  ];

  return (
    <div className="bg-neutral-950 text-white min-h-screen">

      <Navbar />

      <main className="max-w-7xl mx-auto px-6 pt-32 space-y-32">

        <section className="text-center">

          <h1 className="text-5xl md:text-6xl font-bold leading-tight">
            Manage Projects <br />
            <span className="text-blue-500">Without the Chaos</span>
          </h1>

          <p className="text-neutral-400 max-w-xl mx-auto mt-6 text-lg">
            A modern issue tracker inspired by Jira.
            Organize tasks, collaborate with your team,
            and ship faster.
          </p>

          <div className="flex justify-center gap-4 mt-10">

            <Link
              to="/register"
              className="bg-blue-600 hover:bg-blue-500 px-6 py-3 rounded-lg font-semibold transition shadow-lg"
            >
              Get Started
            </Link>

            <Link
              to="/login"
              className="border border-neutral-700 hover:border-neutral-500 px-6 py-3 rounded-lg transition"
            >
              Login
            </Link>

          </div>
        </section>

        <section id="features">

          <h2 className="text-3xl font-bold text-center mb-12">
            Powerful Features
          </h2>

          <div className="grid md:grid-cols-3 gap-8">

            <div className="p-6 bg-neutral-900 rounded-xl border border-neutral-800 hover:border-neutral-700 transition-transform duration-200 hover:scale-105">
              <h3 className="text-lg font-semibold mb-2">
                Kanban Boards
              </h3>
              <p className="text-neutral-400">
                Drag and drop tasks across workflow columns.
              </p>
            </div>

            <div className="p-6 bg-neutral-900 rounded-xl border border-neutral-800 hover:border-neutral-700 transition-transform duration-200 hover:scale-105">
              <h3 className="text-lg font-semibold mb-2">
                Issue Tracking
              </h3>
              <p className="text-neutral-400">
                Manage bugs, stories, and tasks with ease.
              </p>
            </div>

            <div className="p-6 bg-neutral-900 rounded-xl border border-neutral-800 hover:border-neutral-700 transition-transform duration-200 hover:scale-105">
              <h3 className="text-lg font-semibold mb-2">
                Team Collaboration
              </h3>
              <p className="text-neutral-400">
                Assign tasks and collaborate with your team.
              </p>
            </div>

            <div className="p-6 bg-neutral-900 rounded-xl border border-neutral-800 hover:border-neutral-700 transition-transform duration-200 hover:scale-105">
              <h3 className="text-lg font-semibold mb-2">
                Workflow Automation
              </h3>
              <p className="text-neutral-400">
                Automate repetitive steps in your process.
              </p>
            </div>

            <div className="p-6 bg-neutral-900 rounded-xl border border-neutral-800 hover:border-neutral-700 transition-transform duration-200 hover:scale-105">
              <h3 className="text-lg font-semibold mb-2">
                Activity Logs
              </h3>
              <p className="text-neutral-400">
                Track every change made to issues.
              </p>
            </div>

            <div className="p-6 bg-neutral-900 rounded-xl border border-neutral-800 hover:border-neutral-700 transition-transform duration-200 hover:scale-105">
              <h3 className="text-lg font-semibold mb-2">
                Real-Time Updates
              </h3>
              <p className="text-neutral-400">
                Instantly see status updates across your team.
              </p>
            </div>
          </div>

        </section>

        <section id="how">

          <h2 className="text-3xl font-bold text-center mb-12">
            How It Works
          </h2>

          <div className="grid md:grid-cols-3 gap-10 text-center">

            <div>
              <div className="text-blue-500 text-4xl font-bold mb-4">1</div>
              <h3 className="font-semibold mb-2">Create Project</h3>
              <p className="text-neutral-400 text-center">
                Start a new workspace and invite teammates.
              </p>
            </div>

            <div>
              <div className="text-blue-500 text-4xl font-bold mb-4">2</div>
              <h3 className="font-semibold mb-2">Add Issues</h3>
              <p className="text-neutral-400 text-center">
                Break work into tasks, stories and bugs.
              </p>
            </div>

            <div>
              <div className="text-blue-500 text-4xl font-bold mb-4">3</div>
              <h3 className="font-semibold mb-2">Track Progress</h3>
              <p className="text-neutral-400 text-center">
                Move issues across the workflow board.
              </p>
            </div>
          </div>

        </section>

        <section id="faq">
          <h2 className="text-3xl font-bold text-center mb-12">
            Frequently Asked Questions
          </h2>

          <div className="space-y-6 max-w-3xl mx-auto">
            {faqs.map((faq, index) => {
              const isOpen = openFaq === index;

              return (
                <div key={faq.question}>
                  <button
                    type="button"
                    className="w-full text-left flex items-center justify-between"
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                    aria-expanded={isOpen}
                  >
                    <h3 className="font-semibold mb-2">{faq.question}</h3>
                    <span className="text-neutral-500 text-xl leading-none">{isOpen ? "−" : "+"}</span>
                  </button>

                  {isOpen && (
                    <p className="text-neutral-400">
                      {faq.answer}
                    </p>
                  )}
                </div>
              );
            })}

          </div>

        </section>

      </main>

      <Footer />

    </div>
  );
}
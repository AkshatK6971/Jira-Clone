export default function Footer() {
  return (
    <footer className="border-t border-neutral-800 mt-8">

      <div className="max-w-7xl mx-auto px-6 py-10 text-sm text-neutral-400 flex flex-col md:flex-row justify-between gap-4">

        <p>© 2026 TaskFlow</p>

        <div className="flex gap-6">
          <a href="#" className="hover:text-white">Privacy</a>
          <a href="#" className="hover:text-white">Terms</a>
          <a href="#" className="hover:text-white">Contact</a>
        </div>

      </div>

    </footer>
  );
}
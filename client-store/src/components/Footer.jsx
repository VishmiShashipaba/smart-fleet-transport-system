
export default function Footer() {
  return (
    <footer className="mt-auto flex flex-col gap-2 border-t border-cyan-100 bg-white px-4 py-5 text-xs text-[#64748b] sm:flex-row sm:items-center sm:justify-between sm:px-8">
      <p>
        &copy; 2026 Smart Fleet and Store. All rights reserved.
      </p>

      <div className="flex gap-4">
        <a
          className="transition hover:text-[#0e7490]"
          href="#help"
        >
          Help Center
        </a>

        <a
          className="transition hover:text-[#0e7490]"
          href="#support"
        >
          Contact Support
        </a>
      </div>
    </footer>
  );
}

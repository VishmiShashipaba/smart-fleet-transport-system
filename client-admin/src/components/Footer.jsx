export default function Footer() {
  return (
    <footer className="mt-auto flex flex-col gap-2 border-t border-slate-200 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-8">
      <p>┬⌐ 2026 Smart Fleet and Store. All rights reserved.</p>
      <div className="flex gap-4">
        <a className="hover:text-cyan-700" href="#help">Help center</a>
        <a className="hover:text-cyan-700" href="#support">Contact support</a>
      </div>
    </footer>
  );
}

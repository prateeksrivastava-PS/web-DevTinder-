// Shared brand/footer row displayed below the nested route content.
const Footer = () => {
  return (
    <footer className="border-t border-slate-200/70 bg-white/70 px-5 py-5 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 sm:flex-row">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-600">
          <span className="brand-mark h-8 w-8 rounded-lg text-sm">D</span>
          <span>DevTinder</span>
        </div>
        <p className="text-sm text-slate-400">
          © {new Date().getFullYear()} DevTinder · Built for meaningful connections
        </p>
      </div>
    </footer>
  );
};

export default Footer;

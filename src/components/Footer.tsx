export default function Footer() {
  return (
    <footer className="relative mt-20 border-t border-royal-violet/30 bg-royal-bg py-10" id="footer">
      {/* Violet top border glow effect */}
      <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-royal-violet to-transparent shadow-[0_-4px_20px_#8B00FF]" />

      <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-center gap-6">
          
          {/* Main info */}
          <div className="text-center">
            <h3 className="cinzel text-lg font-bold tracking-widest text-white">COLOSSAL</h3>
            <p className="mt-1 text-xs text-gray-500 font-medium tracking-wide">
              Tip Anyone. Anywhere. On Arc.
            </p>
          </div>

          {/* Social Follow Actions */}
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <span className="text-sm text-gray-400">Built by <strong className="text-white">Edris Ejaz</strong></span>
            
            <a
              href="https://x.com/edris_541"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-full border border-royal-violet/40 bg-royal-surface/80 px-4.5 py-1.5 text-xs font-semibold text-royal-accent shadow-[0_0_15px_rgba(139,0,255,0.15)] transition-all duration-300 hover:scale-105 hover:border-royal-accent hover:bg-royal-violet/20 hover:text-white"
              id="twitter-follow-button"
            >
              {/* Official X Logo SVG */}
              <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
              Follow @edris_541
            </a>
          </div>

          {/* Infrastructure provider node tag */}
          <div className="flex items-center gap-2 rounded-full bg-royal-surface border border-royal-violet/10 px-3 py-1 text-[10px] text-gray-500 tracking-wider">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-royal-accent opacity-75"></span>
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-royal-accent"></span>
            </span>
            POWERED BY ARC TESTNET
          </div>

        </div>
      </div>
    </footer>
  );
}

import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAccount } from 'wagmi';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { Menu, X, ShieldAlert, Award, HeartHandshake, Home as HomeIcon, Crown, Sparkles, ChevronDown, Eye } from 'lucide-react';
import Logo from './Logo';
import PremiumWalletCard from './PremiumWalletCard';
import { OWNER_WALLET } from '../contracts/config';

export default function Navbar() {
  const { address } = useAccount();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [showWalletCard, setShowWalletCard] = useState(false);

  // Check if owner
  const isOwner = address?.toLowerCase() === OWNER_WALLET.toLowerCase();

  const links = [
    { name: 'Home', path: '/', icon: HomeIcon },
    { name: 'My Tips', path: '/my-tips', icon: HeartHandshake },
    { name: 'Leaderboard', path: '/leaderboard', icon: Award },
    { name: 'Global Activity', path: '/activity', icon: Eye },
  ];

  // Dynamically add Admin link for owner
  if (isOwner) {
    links.push({ name: 'Admin', path: '/admin', icon: ShieldAlert });
  }

  const isActive = (path: string) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <nav className="sticky top-0 z-40 w-full border-b border-royal-violet/20 bg-royal-bg/85 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-20 items-center justify-between">
          
          {/* Logo Left */}
          <Link to="/" className="flex items-center" id="nav-logo">
            <Logo size="sm" />
          </Link>

          {/* Desktop Links Middle */}
          <div className="hidden md:flex items-center gap-8">
            {links.map((link) => {
              const active = isActive(link.path);
              const IconComp = link.icon;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  id={`nav-link-${link.name.toLowerCase()}`}
                  className={`relative flex items-center gap-1.5 px-3 py-2 text-sm font-medium transition-all duration-300 hover:text-white ${
                    active ? 'text-white' : 'text-gray-400'
                  }`}
                >
                  <IconComp className={`h-4 w-4 ${active ? 'text-royal-accent' : 'text-gray-500'}`} />
                  {link.name}
                  {active && (
                    <span 
                      className="absolute bottom-0 left-0 h-[2px] w-full bg-royal-violet shadow-[0_0_12px_#8B00FF]" 
                      id={`nav-active-glow-${link.name.toLowerCase()}`}
                    />
                  )}
                </Link>
              );
            })}
          </div>

          {/* Connect Button + Mobile Menu Toggle Right */}
          <div className="flex items-center gap-4">
            <div className="hidden sm:block">
              <ConnectButton.Custom>
                {({
                  account,
                  chain,
                  openConnectModal,
                  openChainModal,
                  mounted,
                }) => {
                  const ready = mounted;
                  const connected = ready && account && chain;

                  if (!connected) {
                    return (
                      <button
                        onClick={openConnectModal}
                        type="button"
                        className="relative group overflow-hidden rounded-xl bg-gradient-to-r from-royal-violet to-violet-600 px-5 py-2.5 text-xs font-bold uppercase tracking-widest text-white shadow-[0_4px_12px_rgba(139,0,255,0.25)] hover:shadow-[0_0_20px_#8B00FF] transition-all duration-300 hover:scale-[1.02] active:scale-95 flex items-center gap-2 cursor-pointer border border-white/10"
                      >
                        <Sparkles className="h-3.5 w-3.5 text-royal-accent" />
                        Connect to Arc
                      </button>
                    );
                  }

                  if (chain.unsupported) {
                    return (
                      <button
                        onClick={openChainModal}
                        type="button"
                        className="rounded-xl bg-royal-danger/15 border border-royal-danger/30 px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider text-royal-danger"
                      >
                        Wrong Network
                      </button>
                    );
                  }

                  return (
                    <div className="relative">
                      <button
                        onClick={() => setShowWalletCard(!showWalletCard)}
                        type="button"
                        className="flex items-center gap-2 px-4 py-2 rounded-xl border border-royal-violet/30 bg-royal-surface/80 hover:border-royal-accent transition-all duration-200 cursor-pointer text-white shadow-[0_0_12px_rgba(139,0,255,0.1)] hover:shadow-[0_0_20px_rgba(139,0,255,0.2)]"
                      >
                        <Crown className="h-3.5 w-3.5 text-amber-400 filter drop-shadow-[0_0_4px_rgba(245,158,11,0.5)]" />
                        <span className="font-mono text-xs font-semibold">{account.displayName}</span>
                        <ChevronDown className={`h-3 w-3 text-silver transition-transform duration-200 ${showWalletCard ? 'rotate-180' : ''}`} />
                      </button>

                      {showWalletCard && (
                        <>
                          <div 
                            className="fixed inset-0 z-40 bg-transparent" 
                            onClick={() => setShowWalletCard(false)} 
                          />
                          <div className="absolute right-0 mt-3 w-80 z-50 origin-top-right">
                            <PremiumWalletCard />
                          </div>
                        </>
                      )}
                    </div>
                  );
                }}
              </ConnectButton.Custom>
            </div>

            {/* Mobile Hamburger Button */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="flex h-12 w-12 items-center justify-center rounded-lg border border-royal-violet/30 bg-royal-surface/50 text-gray-300 hover:border-royal-accent hover:text-white md:hidden"
              id="mobile-menu-toggle"
              aria-label="Toggle menu"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Slideout Menu */}
      {isOpen && (
        <div className="border-t border-royal-violet/20 bg-royal-surface md:hidden" id="mobile-drawer">
          <div className="space-y-2 px-4 py-6">
            <div className="flex justify-center pb-4 sm:hidden">
              <ConnectButton.Custom>
                {({
                  account,
                  chain,
                  openConnectModal,
                  openChainModal,
                  mounted,
                }) => {
                  const ready = mounted;
                  const connected = ready && account && chain;

                  if (!connected) {
                    return (
                      <button
                        onClick={openConnectModal}
                        type="button"
                        className="w-full relative group overflow-hidden rounded-xl bg-gradient-to-r from-royal-violet to-violet-600 py-3 text-xs font-bold uppercase tracking-widest text-white shadow-[0_4px_12px_rgba(139,0,255,0.25)] flex items-center justify-center gap-2 cursor-pointer border border-white/10"
                      >
                        <Sparkles className="h-3.5 w-3.5 text-royal-accent" />
                        Connect Wallet
                      </button>
                    );
                  }

                  if (chain.unsupported) {
                    return (
                      <button
                        onClick={openChainModal}
                        type="button"
                        className="w-full rounded-xl bg-royal-danger/15 border border-royal-danger/30 py-3 text-xs font-mono font-bold uppercase tracking-wider text-royal-danger text-center"
                      >
                        Wrong Network
                      </button>
                    );
                  }

                  return (
                    <div className="w-full space-y-3">
                      <div className="flex items-center justify-between p-3 rounded-xl border border-royal-violet/20 bg-royal-surface/30">
                        <div className="flex items-center gap-2">
                          <Crown className="h-3.5 w-3.5 text-amber-400" />
                          <span className="font-mono text-xs font-semibold text-white">{account.displayName}</span>
                        </div>
                        <span className="text-[9px] px-2 py-0.5 rounded bg-royal-violet/20 text-royal-accent">CONNECTED</span>
                      </div>
                      <PremiumWalletCard />
                    </div>
                  );
                }}
              </ConnectButton.Custom>
            </div>
            
            {links.map((link) => {
              const active = isActive(link.path);
              const IconComp = link.icon;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3.5 text-base font-medium transition-all ${
                    active
                      ? 'bg-royal-violet/10 text-white border border-royal-violet/30'
                      : 'text-gray-400 hover:bg-royal-surface/80 hover:text-white'
                  }`}
                >
                  <IconComp className="h-5 w-5 text-royal-accent" />
                  {link.name}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </nav>
  );
}

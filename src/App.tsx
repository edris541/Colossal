import '@rainbow-me/rainbowkit/styles.css';
import { WagmiProvider } from 'wagmi';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RainbowKitProvider, darkTheme } from '@rainbow-me/rainbowkit';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';

import { config } from './contracts/config';
import GalaxyBackground from './components/GalaxyBackground';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Pages
import Home from './pages/Home';
import MyTips from './pages/MyTips';
import TipProfile from './pages/TipProfile';
import Leaderboard from './pages/Leaderboard';
import Admin from './pages/Admin';
import SendTip from './pages/SendTip';
import Activity from './pages/Activity';

// Create Tanquery query client
const queryClient = new QueryClient();

export default function App() {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider 
          theme={darkTheme({
            accentColor: '#8B00FF', // Royal purple accent color match
            accentColorForeground: 'white',
            borderRadius: 'medium',
            overlayBlur: 'large',
          })}
        >
          <Router>
            {/* Fully responsive immersive galaxy visual canvas background */}
            <GalaxyBackground />

            {/* Main Interactive Interface Container Layer stacked precisely above Galaxy Canvas */}
            <div className="relative z-10 flex min-h-screen flex-col bg-transparent text-white">
              {/* Navigation Header */}
              <Navbar />

              {/* Primary Content body */}
              <main className="flex-grow py-8 sm:py-12 relative z-10">
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/send-tip" element={<SendTip />} />
                  <Route path="/activity" element={<Activity />} />
                  <Route path="/my-tips" element={<MyTips />} />
                  <Route path="/tip/:address" element={<TipProfile />} />
                  <Route path="/leaderboard" element={<Leaderboard />} />
                  <Route path="/admin" element={<Admin />} />
                </Routes>
              </main>

              {/* Bottom Footer block */}
              <Footer />
            </div>
          </Router>
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}

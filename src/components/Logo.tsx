import { motion } from 'framer-motion';

export default function Logo({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const isLg = size === 'lg';
  const isSm = size === 'sm';

  const iconSize = isLg ? 64 : isSm ? 32 : 44;
  const textSize = isLg ? 'text-4xl' : isSm ? 'text-lg' : 'text-2xl';

  return (
    <div className="flex items-center gap-3 select-none">
      {/* Crown SVG made of violet crystal shards with silver outlines */}
      <div className="relative" style={{ width: iconSize, height: iconSize }}>
        <svg
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full glow-filter"
        >
          {/* Tip / helper arrow symbols floating around the crown */}
          <path
            d="M50 8 L54 16 L46 16 Z"
            fill="#E0B0FF"
            className="animate-pulse"
          />
          <path
            d="M18 35 L24 38 L20 44 Z"
            fill="#C0C0C0"
            className="animate-pulse"
            style={{ animationDelay: '1s' }}
          />
          <path
            d="M82 35 L76 38 L80 44 Z"
            fill="#C0C0C0"
            className="animate-pulse"
            style={{ animationDelay: '2s' }}
          />

          {/* Shards of the crown */}
          {/* Left Wing Shard */}
          <path
            d="M20 65 L32 40 L40 55 L35 70 Z"
            fill="#5a00a8"
            stroke="#C0C0C0"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {/* Inner Left Shard */}
          <path
            d="M35 70 L40 55 L50 78 L42 80 Z"
            fill="#8B00FF"
            stroke="#C0C0C0"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {/* Center Peak Shard */}
          <path
            d="M50 30 L40 55 L50 78 L50 30 Z"
            fill="#E0B0FF"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M50 30 L60 55 L50 78 L50 30 Z"
            fill="#b56bf5"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Inner Right Shard */}
          <path
            d="M65 70 L60 55 L50 78 L58 80 Z"
            fill="#8B00FF"
            stroke="#C0C0C0"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {/* Right Wing Shard */}
          <path
            d="M80 65 L68 40 L60 55 L65 70 Z"
            fill="#5a00a8"
            stroke="#C0C0C0"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />

          {/* Crown Base Band */}
          <path
            d="M28 73 Q50 82 72 73 L74 77 Q50 86 26 77 Z"
            fill="#C0C0C0"
            stroke="#FFFFFF"
            strokeWidth="1"
          />

          {/* Crown Jewels (small glowing items) */}
          <circle cx="50" cy="27" r="3" fill="#FFFFFF" />
          <circle cx="32" cy="37" r="2.5" fill="#E0B0FF" />
          <circle cx="68" cy="37" r="2.5" fill="#E0B0FF" />
        </svg>

        {/* Subtle silver shimmer animation across crown */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full animate-[shimmer_4s_infinite] pointer-events-none" />
      </div>

      {/* Styled text "Colossal" representing the monarchic brand */}
      <span className={`cinzel font-black tracking-widest uppercase shimmer-text ${textSize}`}>
        Colossal
      </span>
    </div>
  );
}

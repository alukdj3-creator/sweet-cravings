import { useState } from 'react';
import { CakeArtVariant } from '../data/cakes';

interface CakeVisualProps {
  image?: string;
  artVariant: CakeArtVariant;
  alt: string;
  className?: string;
}

function PatisserieSvgArt({ variant }: { variant: CakeArtVariant }) {
  switch (variant) {
    case 'black-forest':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
          <defs>
            <radialGradient id="bf-bg" cx="50%" cy="42%" r="65%">
              <stop offset="0%" stopColor="#FDF9F3" />
              <stop offset="100%" stopColor="#EFE4DA" />
            </radialGradient>
            <linearGradient id="bf-choc" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4A2B1B" />
              <stop offset="100%" stopColor="#2B160C" />
            </linearGradient>
          </defs>
          <rect width="400" height="300" fill="url(#bf-bg)" />
          <ellipse cx="200" cy="248" rx="118" ry="12" fill="#D9C8B8" opacity="0.55" />
          {/* Pedestal */}
          <rect x="182" y="216" width="36" height="28" rx="4" fill="#F4EDE4" stroke="#DDD0C3" />
          <ellipse cx="200" cy="244" rx="52" ry="8" fill="#FAF6F0" stroke="#DDD0C3" />
          <ellipse cx="200" cy="215" rx="112" ry="14" fill="#FFFDF9" stroke="#DDD0C3" />
          {/* Cake Body */}
          <path d="M116 146 L116 206 C116 218, 284 218, 284 206 L284 146 Z" fill="url(#bf-choc)" />
          {/* Chantilly cream middle stripe */}
          <path d="M116 172 Q150 180 200 179 Q250 180 284 172 L284 184 Q250 191 200 190 Q150 191 116 184 Z" fill="#FFF8F1" />
          {/* Top Cream Frosting */}
          <ellipse cx="200" cy="146" rx="84" ry="17" fill="#FFFDF9" />
          {/* Chocolate shavings */}
          <path d="M126 148 Q160 156 200 156 Q240 156 274 148" fill="none" stroke="#3D2314" strokeWidth="4" strokeDasharray="7 5" strokeLinecap="round" />
          {/* Whipped rosettes & cherries */}
          {[142, 171, 200, 229, 258].map((cx, i) => (
            <g key={cx}>
              <circle cx={cx} cy={i === 2 ? 137 : 140} r="10" fill="#FFF8F2" stroke="#EDE0D4" />
              <circle cx={cx} cy={i === 2 ? 127 : 131} r="7" fill="#8C1D2F" />
              <circle cx={cx - 2} cy={i === 2 ? 125 : 129} r="2" fill="#D6687A" opacity="0.85" />
              <path d={`M${cx} ${i === 2 ? 121 : 125} Q${cx + 4} 112 ${cx + 9} 111`} fill="none" stroke="#4D6B3C" strokeWidth="1.6" strokeLinecap="round" />
            </g>
          ))}
        </svg>
      );

    case 'white-forest':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
          <defs>
            <radialGradient id="wf-bg" cx="50%" cy="42%" r="65%">
              <stop offset="0%" stopColor="#FFFDF9" />
              <stop offset="100%" stopColor="#F4E9E5" />
            </radialGradient>
          </defs>
          <rect width="400" height="300" fill="url(#wf-bg)" />
          <ellipse cx="200" cy="248" rx="116" ry="12" fill="#DECBC6" opacity="0.45" />
          {/* Pedestal */}
          <rect x="184" y="216" width="32" height="28" rx="4" fill="#FBF7F2" stroke="#E2D6CC" />
          <ellipse cx="200" cy="244" rx="50" ry="8" fill="#FFFDF9" stroke="#E2D6CC" />
          <ellipse cx="200" cy="215" rx="110" ry="13" fill="#FFFDF9" stroke="#E2D6CC" />
          {/* Ivory Vanilla Cake Body */}
          <path d="M118 145 L118 206 C118 218, 282 218, 282 206 L282 145 Z" fill="#FBF5EB" stroke="#EADFD2" />
          {/* White chocolate curl texture */}
          {[132, 154, 178, 202, 226, 250, 268].map((x, idx) => (
            <rect
              key={x}
              x={x}
              y={162 + (idx % 2) * 14}
              width="9"
              height="16"
              rx="3"
              transform={`rotate(${(idx % 3 - 1) * 18} ${x + 4} ${170 + (idx % 2) * 14})`}
              fill="#FFFDF8"
              stroke="#E6D8C8"
            />
          ))}
          <ellipse cx="200" cy="145" rx="82" ry="16" fill="#FFFDF9" stroke="#EADFD2" />
          {/* White Chocolate Curls Crown + Crimson Cherries */}
          {[150, 182, 218, 250].map((cx) => (
            <g key={cx}>
              <circle cx={cx} cy="138" r="9" fill="#FFF8EE" stroke="#E6D8C8" />
              <circle cx={cx} cy="130" r="6.5" fill="#B52B45" />
              <circle cx={cx - 1.5} cy="128" r="1.8" fill="#F49CAE" />
            </g>
          ))}
          <circle cx="200" cy="127" r="7.5" fill="#9E1E36" />
          <circle cx="198" cy="125" r="2" fill="#F49CAE" />
        </svg>
      );

    case 'vanilla-birthday':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
          <defs>
            <radialGradient id="vb-bg" cx="50%" cy="42%" r="65%">
              <stop offset="0%" stopColor="#FFFDF9" />
              <stop offset="100%" stopColor="#F7E6E8" />
            </radialGradient>
          </defs>
          <rect width="400" height="300" fill="url(#vb-bg)" />
          <ellipse cx="200" cy="248" rx="116" ry="12" fill="#DFC3C7" opacity="0.45" />
          <rect x="184" y="216" width="32" height="28" rx="4" fill="#FFFDF9" stroke="#E5D5CE" />
          <ellipse cx="200" cy="244" rx="50" ry="8" fill="#FFFDF9" stroke="#E5D5CE" />
          <ellipse cx="200" cy="215" rx="110" ry="13" fill="#FFFDF9" stroke="#E5D5CE" />
          {/* Pastel Blush Buttercream Body */}
          <path d="M120 144 L120 205 C120 217, 280 217, 280 205 L280 144 Z" fill="#F9DFE3" stroke="#EBC5CC" />
          {/* Soft gold pearl border */}
          {[132, 150, 168, 186, 204, 222, 240, 258, 272].map((cx) => (
            <circle key={cx} cx={cx} cy="208" r="3.5" fill="#E8C382" />
          ))}
          {/* Top Ivory Cream */}
          <ellipse cx="200" cy="144" rx="80" ry="15" fill="#FFF9F3" stroke="#EBC5CC" />
          {/* Piped Rosettes */}
          {[144, 172, 200, 228, 256].map((cx) => (
            <circle key={cx} cx={cx} cy="138" r="8.5" fill="#F3C9D1" stroke="#E4B0BA" />
          ))}
          {/* Taper Candle */}
          <rect x="197" y="96" width="6" height="36" rx="2" fill="#FFFDF9" stroke="#DFC8B6" />
          <path d="M200 79 C205 86, 204 93, 200 94 C196 93, 195 86, 200 79 Z" fill="#E99B44" />
          <circle cx="200" cy="87" r="10" fill="#F7C97E" opacity="0.22" />
        </svg>
      );

    case 'premium-oreo':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
          <defs>
            <radialGradient id="or-bg" cx="50%" cy="42%" r="65%">
              <stop offset="0%" stopColor="#FCF9F4" />
              <stop offset="100%" stopColor="#EAE1D9" />
            </radialGradient>
          </defs>
          <rect width="400" height="300" fill="url(#or-bg)" />
          <ellipse cx="200" cy="248" rx="116" ry="12" fill="#CFC1B4" opacity="0.55" />
          <rect x="184" y="216" width="32" height="28" rx="4" fill="#FAF6F0" stroke="#DDD0C3" />
          <ellipse cx="200" cy="244" rx="50" ry="8" fill="#FFFDF9" stroke="#DDD0C3" />
          <ellipse cx="200" cy="215" rx="110" ry="13" fill="#FFFDF9" stroke="#DDD0C3" />
          {/* Cookies & Cream Base */}
          <path d="M118 145 L118 206 C118 218, 282 218, 282 206 L282 145 Z" fill="#F3EDE5" stroke="#DDD0C3" />
          {/* Cookie speckles */}
          {[
            [138, 175], [156, 192], [178, 168], [202, 196], [228, 172], [254, 188], [268, 166],
            [146, 198], [190, 184], [240, 198],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="2.6" fill="#3A251B" opacity="0.7" />
          ))}
          {/* Rich Chocolate Ganache Drip */}
          <path
            d="M118 145 Q118 160 132 162 Q144 164 148 186 Q152 194 158 184 Q162 158 178 160 Q190 162 195 178 Q202 186 208 172 Q216 156 232 160 Q244 164 248 184 Q254 192 260 176 Q268 158 282 154 L282 145 Z"
            fill="#3D2314"
          />
          <ellipse cx="200" cy="145" rx="82" ry="16" fill="#3D2314" />
          {/* Perched Oreo Biscuits */}
          {[155, 200, 245].map((cx, i) => (
            <g key={cx} transform={`translate(${cx}, ${i === 1 ? 131 : 135}) rotate(${(i - 1) * 14})`}>
              <ellipse cx="0" cy="0" rx="16" ry="13" fill="#2A1A12" />
              <ellipse cx="0" cy="0" rx="11" ry="8.5" fill="none" stroke="#4D362A" strokeWidth="1.3" strokeDasharray="2 2" />
              <rect x="-15" y="-2" width="30" height="4" rx="2" fill="#FFFDF8" opacity="0.9" />
            </g>
          ))}
        </svg>
      );

    case 'cupcake-box':
    default:
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
          <defs>
            <radialGradient id="cp-bg" cx="50%" cy="42%" r="65%">
              <stop offset="0%" stopColor="#FFFDF9" />
              <stop offset="100%" stopColor="#F5E4E7" />
            </radialGradient>
          </defs>
          <rect width="400" height="300" fill="url(#cp-bg)" />
          <ellipse cx="200" cy="238" rx="126" ry="14" fill="#DCC7C2" opacity="0.45" />
          {/* Boutique Tray */}
          <ellipse cx="200" cy="222" rx="122" ry="18" fill="#FFFDF9" stroke="#E4D6CB" />
          {/* Three Artisanal Cupcakes */}
          {[
            { x: 132, cup: '#6B3F28', frost: '#F5CBD2', accent: '#B8344B' },
            { x: 200, cup: '#3D2314', frost: '#532F1D', accent: '#D8B173' },
            { x: 268, cup: '#B8746D', frost: '#FFFDF8', accent: '#A8263C' },
          ].map((c) => (
            <g key={c.x}>
              <path d={`M${c.x - 24} 174 L${c.x - 18} 214 Q${c.x} 220 ${c.x + 18} 214 L${c.x + 24} 174 Z`} fill={c.cup} />
              <path d={`M${c.x - 27} 174 Q${c.x - 28} 150 ${c.x} 145 Q${c.x + 28} 150 ${c.x + 27} 174 Q${c.x} 182 ${c.x - 27} 174 Z`} fill={c.frost} />
              <path d={`M${c.x - 18} 154 Q${c.x} 130 ${c.x + 18} 154 Q${c.x} 162 ${c.x - 18} 154 Z`} fill={c.frost} />
              <circle cx={c.x} cy="134" r="5" fill={c.accent} />
            </g>
          ))}
        </svg>
      );
  }
}

export function CakeVisual({ image, artVariant, alt, className = '' }: CakeVisualProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const imageFailed = Boolean(image && failedSrc === image);

  if (image && !imageFailed) {
    return (
      <img
        key={image}
        src={image}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailedSrc(image)}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  return (
    <div className={`w-full h-full bg-cream flex items-center justify-center ${className}`}>
      <PatisserieSvgArt variant={artVariant} />
    </div>
  );
}

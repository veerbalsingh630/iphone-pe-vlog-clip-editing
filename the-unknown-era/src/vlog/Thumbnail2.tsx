/** Two more thumbnail options for the vlog, using the creator's own photos (bale cutting, Sardar Ji Traders) and frames. */
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {anton, montserrat} from '../lib/fonts';

const INK = '#0b0b0f';
const YELLOW = '#ffd21f';
const RED = '#ff2a3a';
const stroke = (w: number): React.CSSProperties => ({WebkitTextStroke: `${w}px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 ${w}px 0 ${INK}`});

/** A: the bale being cut open, the creator's surprised face, "BALE MEIN KYA HAI?" */
export const ThumbBale: React.FC = () => (
  <AbsoluteFill style={{background: '#111', overflow: 'hidden'}}>
    <Img src={staticFile('vlog/thumb/cutter.jpg')} style={{position: 'absolute', left: 60, top: -30, width: 1420, height: 802, objectFit: 'cover', filter: 'saturate(1.35) contrast(1.12) brightness(1.08)'}} />
    <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(8,8,16,0.85) 0%, rgba(8,8,16,0.55) 28%, rgba(8,8,16,0) 52%)'}} />
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0) 40%)'}} />
    <svg width={1280} height={720} style={{position: 'absolute'}}>
      {/* circle on the cutter biting the wire */}
      <circle cx={985} cy={505} r={120} fill="none" stroke={RED} strokeWidth={13} />
      <path d="M 1150 300 C 1120 360, 1095 380, 1080 405" stroke={RED} strokeWidth={13} fill="none" strokeLinecap="round" />
      <path d="M 1060 382 L 1076 412 L 1106 398" stroke={RED} strokeWidth={13} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
    <Img src={staticFile('vlog/thumb/face.png')} style={{position: 'absolute', left: -400, top: -10, height: 760, filter: 'drop-shadow(0 0 18px rgba(255,210,31,0.5)) drop-shadow(8px 10px 0 rgba(0,0,0,0.6))'}} />
    <div style={{position: 'absolute', right: 26, top: 6, textAlign: 'right', lineHeight: 0.98}}>
      <div style={{fontFamily: anton, fontSize: 120, color: '#fff', letterSpacing: 2, ...stroke(8)}}>BALE MEIN</div>
      <div style={{fontFamily: anton, fontSize: 140, color: YELLOW, letterSpacing: 2, ...stroke(9)}}>
        KYA HAI?<span style={{fontFamily: 'Noto Color Emoji', fontSize: 104, marginLeft: 12, WebkitTextStroke: 0, textShadow: 'none'}}>😱</span>
      </div>
    </div>
    <div style={{position: 'absolute', right: 30, bottom: 26, transform: 'rotate(-2deg)', background: RED, border: `6px solid ${INK}`, boxShadow: `8px 8px 0 ${INK}`, borderRadius: 14, padding: '6px 22px'}}>
      <span style={{fontFamily: montserrat, fontWeight: 900, fontSize: 46, color: '#fff', letterSpacing: 1}}>PANIPAT THRIFT MARKET</span>
    </div>
  </AbsoluteFill>
);

/** B: Sardar Ji Traders with the jacket, the smiling duo cut out, "GWALIOR TO PANIPAT · THRIFT MARKET" */
export const ThumbShop: React.FC = () => (
  <AbsoluteFill style={{background: '#111', overflow: 'hidden'}}>
    <Img src={staticFile('vlog/thumb/shop.jpg')} style={{position: 'absolute', left: -60, top: -40, width: 1400, height: 802, objectFit: 'cover', filter: 'saturate(1.3) contrast(1.1) brightness(1.06)'}} />
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.78) 0%, rgba(0,0,0,0.35) 30%, rgba(0,0,0,0) 48%)'}} />
    <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 40%)'}} />
    <svg width={1280} height={720} style={{position: 'absolute'}}>
      <ellipse cx={1030} cy={445} rx={180} ry={235} fill="none" stroke={RED} strokeWidth={13} transform="rotate(8 1030 445)" />
    </svg>
    <Img src={staticFile('vlog/thumb/duo.png')} style={{position: 'absolute', left: -150, top: 190, height: 600, filter: 'drop-shadow(0 0 16px rgba(255,210,31,0.45)) drop-shadow(8px 10px 0 rgba(0,0,0,0.6))'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 4, textAlign: 'center'}}>
      <span style={{fontFamily: anton, fontSize: 112, color: '#fff', letterSpacing: 2, ...stroke(8)}}>GWALIOR </span>
      <span style={{fontFamily: anton, fontSize: 92, color: YELLOW, ...stroke(7)}}>TO </span>
      <span style={{fontFamily: anton, fontSize: 112, color: '#fff', letterSpacing: 2, ...stroke(8)}}>PANIPAT</span>
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 138, display: 'flex', justifyContent: 'center'}}>
      <div style={{transform: 'rotate(-2deg)', background: RED, border: `6px solid ${INK}`, boxShadow: `8px 8px 0 ${INK}`, borderRadius: 14, padding: '0 26px 4px'}}>
        <span style={{fontFamily: anton, fontSize: 82, color: '#fff', letterSpacing: 2}}>THRIFT MARKET</span>
        <span style={{fontFamily: 'Noto Color Emoji', fontSize: 64, marginLeft: 14}}>🛍️</span>
      </div>
    </div>
    <div style={{position: 'absolute', right: 26, bottom: 24, transform: 'rotate(-3deg)', background: YELLOW, border: `6px solid ${INK}`, boxShadow: `8px 8px 0 ${INK}`, borderRadius: 14, padding: '4px 20px'}}>
      <span style={{fontFamily: montserrat, fontWeight: 900, fontSize: 46, color: INK}}>VIDESHI JACKETS</span>
      <span style={{fontFamily: 'Noto Color Emoji', fontSize: 42, marginLeft: 10}}>🔥</span>
    </div>
  </AbsoluteFill>
);

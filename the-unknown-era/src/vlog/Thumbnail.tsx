/** YouTube thumbnail (1280x720) for "Gwalior To Panipat for Thrift Market", built from the creator's own frames. */
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {anton, montserrat} from '../lib/fonts';

const INK = '#0b0b0f';
const YELLOW = '#ffd21f';
const RED = '#ff2a3a';

export const VlogThumbnail: React.FC = () => (
  <AbsoluteFill style={{background: '#111', overflow: 'hidden'}}>
    {/* colourful bale of clothes, pushed right and saturated */}
    <Img src={staticFile('vlog/thumb/bale.jpg')} style={{position: 'absolute', left: 260, top: -40, width: 1150, height: 800, objectFit: 'cover', filter: 'saturate(1.45) contrast(1.12) brightness(1.05)'}} />
    <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(10,10,20,0.92) 0%, rgba(10,10,20,0.75) 30%, rgba(10,10,20,0.05) 62%, rgba(10,10,20,0) 100%)'}} />
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 38%)'}} />
    {/* red circle on the bale */}
    <svg width={1280} height={720} style={{position: 'absolute'}}>
      <ellipse cx={985} cy={505} rx={250} ry={175} fill="none" stroke={RED} strokeWidth={14} transform="rotate(-6 985 505)" />
      <path d="M 700 330 C 760 360, 790 380, 790 420" stroke={RED} strokeWidth={14} fill="none" strokeLinecap="round" />
      <path d="M 766 404 L 792 442 L 818 402" stroke={RED} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
    {/* creator, big, cut out with a white outline */}
    <Img src={staticFile('vlog/thumb/face.png')} style={{position: 'absolute', left: -368, top: -14, height: 790, filter: 'drop-shadow(0 0 18px rgba(255,210,31,0.55)) drop-shadow(8px 10px 0 rgba(0,0,0,0.6))'}} />
    {/* text */}
    <div style={{position: 'absolute', right: 30, top: 18, textAlign: 'right'}}>
      <div style={{fontFamily: anton, fontSize: 150, lineHeight: 1, color: YELLOW, WebkitTextStroke: `9px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 9px 0 ${INK}`, letterSpacing: 2}}>PANIPAT</div>
      <div style={{display: 'inline-block', marginTop: 6, transform: 'rotate(-2deg)', background: RED, border: `6px solid ${INK}`, boxShadow: `8px 8px 0 ${INK}`, borderRadius: 14, padding: '2px 22px 6px'}}>
        <span style={{fontFamily: anton, fontSize: 84, color: '#fff', letterSpacing: 2}}>THRIFT MARKET</span>
      </div>
    </div>
    <div style={{position: 'absolute', left: 470, bottom: 26, transform: 'rotate(-3deg)', background: YELLOW, border: `6px solid ${INK}`, boxShadow: `8px 8px 0 ${INK}`, borderRadius: 16, padding: '6px 22px'}}>
      <span style={{fontFamily: montserrat, fontWeight: 900, fontSize: 50, color: INK, letterSpacing: 1}}>VIDESHI KAPDE</span>
      <span style={{fontFamily: 'Noto Color Emoji', fontSize: 46, marginLeft: 12}}>🔥</span>
    </div>
  </AbsoluteFill>
);

import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Globe, Stars} from './components/Globe';
import {WorldMap} from './components/WorldMap';

export const DevMaps: React.FC<{mode?: string}> = ({mode = 'a'}) => {
  const t = useCurrentFrame();
  if (mode === 'b')
    return (
      <AbsoluteFill style={{background: '#02050c'}}>
        <svg width={1920} height={1080}>
          <Stars t={t} />
          <Globe t={t} cx={700} cy={540} r={380} lon={20 + t * 0.2} lat={20} mood="night" lines={[{from: [-77, 38.9], to: [37.6, 55.7], p: 0.7}]} />
          <Globe t={t} cx={1500} cy={540} r={250} lon={100} lat={10} mood="hopeful" />
        </svg>
      </AbsoluteFill>
    );
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: 0, top: 0, transform: 'scale(0.5)', transformOrigin: '0 0'}}>
        <WorldMap t={t} style="illustrated" center={[15, 25]} zoom={1} />
      </div>
      <div style={{position: 'absolute', left: 960, top: 0, transform: 'scale(0.5)', transformOrigin: '0 0'}}>
        <WorldMap t={t} style="digital" center={[40, 40]} zoom={2.2} markers={[{lon: 37.6, lat: 55.7}]} arcs={[{from: [-0.1, 51.5], to: [116, 40], p: 0.8}]} />
      </div>
      <div style={{position: 'absolute', left: 0, top: 540, transform: 'scale(0.5)', transformOrigin: '0 0'}}>
        <WorldMap t={t} style="alert" center={[60, 30]} zoom={1.5} regions={[{name: 'India', color: '#ffb02e', a: 1}]} />
      </div>
      <div style={{position: 'absolute', left: 960, top: 540, transform: 'scale(0.5)', transformOrigin: '0 0'}}>
        <WorldMap t={t} style="hopeful" center={[10, 47]} zoom={5} network={{nodes: [[2.35, 48.9], [13.4, 52.5], [-0.1, 51.5], [12.5, 41.9]], p: 1}} />
      </div>
    </AbsoluteFill>
  );
};

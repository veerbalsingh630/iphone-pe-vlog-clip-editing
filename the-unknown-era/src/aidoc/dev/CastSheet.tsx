import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {AP, JENSEN, JENSEN_1993, MUSK, Person, TRUMP, heldChip} from '../cast';

export const CastSheet: React.FC = () => {
  const t = useCurrentFrame();
  const leads = [JENSEN, MUSK, TRUMP];
  return (
    <AbsoluteFill style={{background: '#2a3442'}}>
      <svg width={1920} height={1080}>
        {leads.map((o, i) => (
          <g key={i}>
            <Person id={`full${i}`} pose={i === 0 ? AP.holdUp(t, 1) : i === 1 ? AP.crossed(t, 2) : AP.speak(t, 3, 0.3, true)} outfit={o} x={180 + i * 260} y={1000} s={420} t={t} heldR={i === 0 ? heldChip() : undefined} />
            <Person id={`head${i}`} pose={AP.stand(t, i, [0.5, -0.2, 0.15][i])} outfit={o} x={1000 + i * 300} y={1500} s={1000} t={t} shadow={0} />
            <Person id={`side${i}`} pose={AP.stand(t, i, 0.9)} outfit={o} x={1000 + i * 300} y={1040} s={380} t={t} />
          </g>
        ))}
        <Person id="young" pose={AP.stand(t, 4, 0.4)} outfit={JENSEN_1993} x={1800} y={1040} s={300} t={t} />
        <Person id="back" pose={(() => { const p = AP.stand(t, 1, 0.4); p.face.back = true; return p; })()} outfit={TRUMP} x={820} y={1040} s={300} t={t} />
      </svg>
    </AbsoluteFill>
  );
};

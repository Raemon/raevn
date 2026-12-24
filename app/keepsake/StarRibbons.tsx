import { useId } from 'react';
import type { Over, RibbonPath } from './ribbonPath';

const STAR = Array.from({ length: 10 }, (_, i) => {
  const angle = (Math.PI / 5) * i - Math.PI / 2;
  const radius = i % 2 ? 0.42 : 1;
  return `${(Math.cos(angle) * radius).toFixed(3)},${(Math.sin(angle) * radius).toFixed(3)}`;
}).join(' ');

const COLORS = {
  red: { edge: '#6d0f22', face: '#a51b35', star: '#f6d9dc' },
  blue: { edge: '#152f66', face: '#24509c', star: '#dbe6fb' },
};

const Ribbon = ({ path, color, width }: { path: RibbonPath; color: keyof typeof COLORS; width: number }) => {
  const { edge, face, star } = COLORS[color];
  return (
    <g fill="none" strokeLinejoin="round">
      <path d={path.d} stroke="#000" strokeOpacity={0.5} strokeWidth={width + 4} />
      <path d={path.d} stroke={edge} strokeWidth={width} />
      <path d={path.d} stroke={face} strokeWidth={width * 0.8} />
      <g fill={star}>
        {path.pointsEvery(width * 1.15).map(({ x, y, angle }, i) => {
          const sideways = (i % 2 ? 1 : -1) * width * 0.16;
          const size = width * (i % 3 ? 0.13 : 0.2);
          const cx = x - Math.sin(angle) * sideways;
          const cy = y + Math.cos(angle) * sideways;
          return (
            <polygon
              key={i}
              points={STAR}
              transform={`translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${(i * 37) % 72}) scale(${size.toFixed(2)})`}
            />
          );
        })}
      </g>
    </g>
  );
};

type StarRibbonsProps = {
  red: RibbonPath;
  blue: RibbonPath;
  redOver: Over[];
  width: number;
};

// The two star-print ribbons from the first ceremony: red for Ray, blue for
// Elizabeth. Blue is drawn on top, then red again wherever it should cross over.
const StarRibbons = ({ red, blue, redOver, width }: StarRibbonsProps) => {
  const clipId = useId();
  return (
    <>
      <clipPath id={clipId}>
        {redOver.map(({ x, y, r }) => (
          <circle key={`${x},${y}`} cx={x} cy={y} r={r} />
        ))}
      </clipPath>
      <Ribbon path={red} color="red" width={width} />
      <Ribbon path={blue} color="blue" width={width} />
      <g clipPath={`url(#${clipId})`}>
        <Ribbon path={red} color="red" width={width} />
      </g>
    </>
  );
};

export default StarRibbons;

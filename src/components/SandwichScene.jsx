import { memo } from 'react';
import { Bread, Filling } from './SandwichArt';
import { BREADS, breadById, fillingById, stackLayers } from '../data/sandwichData';

// Бутерброд в окне: слои падают на тарелку один за другим и сами подстраиваются по высоте.
// #7A2432 в тёмной теме не используем (глобальная перекраска svg).
const LIGHT = { plate: '#f8fafc', rim: '#cbd5e1', well: '#eef2f7', shadow: '#0f172a', ring: '#7A2432' };
const DARK = { plate: '#1c1c1f', rim: '#3a3a40', well: '#151517', shadow: '#000000', ring: '#60a5fa' };

const CX = 210;
const BASE = 290;
const HALF = 115;
const AVAILABLE = 232;

// Один слой: перерисовывается только при смене своего содержимого, а не при каждом новом ингредиенте
const LayerArt = memo(function LayerArt({ type, id, flip, bread }) {
  const node = type === 'filling' ? <Filling spec={fillingById[id]} /> : <Bread bread={bread} top={type === 'top'} />;
  return <g className="sw-drop">{flip ? <g transform="scale(-1 1)">{node}</g> : node}</g>;
});

export function SandwichScene({ breadId, picked, closed, dark }) {
  const palette = dark ? DARK : LIGHT;
  const bread = breadById[breadId] ?? BREADS[0];
  const { layers, total } = stackLayers(bread.id, picked, closed);
  const scale = Math.min(1, AVAILABLE / total);

  return (
    <svg viewBox="0 0 420 330" width="100%" role="img" aria-label="Бутерброд" style={{ display: 'block' }}>
      <ellipse cx={CX} cy={BASE + 6} rx={186} ry={34} fill={palette.shadow} opacity={dark ? 0.5 : 0.08} />
      <ellipse cx={CX} cy={BASE} rx={180} ry={32} fill={palette.plate} stroke={palette.rim} strokeWidth="2" />
      <ellipse cx={CX} cy={BASE - 1} rx={146} ry={24} fill={palette.well} stroke={palette.ring} strokeWidth="1.4" strokeDasharray="5 6" opacity="0.9" />
      <ellipse cx={CX} cy={BASE - 2} rx={HALF + 12} ry={10} fill={palette.shadow} opacity={dark ? 0.45 : 0.12} />
      <g style={{ transform: `scale(${scale})`, transformOrigin: `${CX}px ${BASE - 4}px`, transition: 'transform 0.4s cubic-bezier(0.34, 1.2, 0.64, 1)' }}>
        {layers.map((layer) => (
          <g key={layer.key} style={{ transform: `translate(${CX + layer.dx}px, ${BASE - 4 - layer.y}px)`, transition: 'transform 0.38s cubic-bezier(0.34, 1.3, 0.64, 1)' }}>
            <LayerArt type={layer.type} id={layer.id} flip={layer.flip} bread={bread} />
          </g>
        ))}
      </g>
    </svg>
  );
}

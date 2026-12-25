import { Bread, Filling } from './SandwichArt';
import { breadById, fillingById, parseSandwichCode, stackLayers } from '../data/sandwichData';

// Бутерброд как иконка продукта (тарелка, «Стол»): та же картинка без тарелки, только атрибуты и явные цвета.
// code вида sw:bread_white:c:butter,cheese*2
export function SandwichIcon({ code }) {
  const spec = parseSandwichCode(code);
  if (!spec) return null;
  const bread = breadById[spec.breadId];
  const { layers, total } = stackLayers(bread.id, spec.picked, spec.closed);
  const size = Math.max(280, total + 24);
  return (
    <svg viewBox={`${-size / 2} ${-total / 2 - size / 2} ${size} ${size}`} width="1.2em" height="1.2em" aria-hidden="true" focusable="false">
      {layers.map((layer) => {
        const node =
          layer.type === 'filling' ? <Filling spec={fillingById[layer.id]} /> : <Bread bread={bread} top={layer.type === 'top'} />;
        return (
          <g key={layer.key} transform={`translate(${layer.dx} ${-layer.y})`}>
            {layer.flip ? <g transform="scale(-1 1)">{node}</g> : node}
          </g>
        );
      })}
    </svg>
  );
}

// Рисунок хлеба и начинок бутерброда (без раскладки по высоте): один и тот же для окна, иконки и стола.
// Цвета заданы прямо в разметке, CSS-классов нет, чтобы картинка попадала в PNG «Стола».
const HALF = 115;

// Волнистая линия слева направо (Q-кривые); reverse рисует справа налево
function wave(x0, x1, y, amp, n, reverse = false) {
  const step = (x1 - x0) / n;
  let d = '';
  for (let i = 0; i < n; i += 1) {
    const k = reverse ? n - 1 - i : i;
    const a = reverse ? x1 - step * i : x0 + step * i;
    const b = reverse ? a - step : a + step;
    d += ` Q ${(a + b) / 2} ${y + (k % 2 ? amp : -amp) * 2} ${b} ${y}`;
  }
  return d;
}

const ruffle = (x0, x1, top, bottom, amp, n) => `M ${x0} ${top}${wave(x0, x1, top, amp, n)} L ${x1} ${bottom} L ${x0} ${bottom} Z`;

function shade(hex, amount) {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v) => Math.max(0, Math.min(255, v + amount));
  const r = ch((n >> 16) & 255);
  const g = ch((n >> 8) & 255);
  const b = ch(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

export function Bread({ bread, top }) {
  const half = bread.long ? 125 : HALF;
  const { crust, crumb } = bread;
  if (!top) {
    return (
      <g>
        <rect x={-half} y={-30} width={half * 2} height={30} rx={12} fill={crust} />
        <rect x={-half + 6} y={-26} width={half * 2 - 12} height={20} rx={8} fill={crumb} />
        <rect x={-half + 14} y={-22} width={half * 2 - 28} height={4} rx={2} fill="#fff" opacity="0.22" />
        {[-70, -20, 38, 84].map((x) => (
          <ellipse key={x} cx={x} cy={-12} rx={4} ry={2} fill={crust} opacity="0.22" />
        ))}
      </g>
    );
  }
  const dome = `M ${-half} 0 L ${-half} -22 C ${-half} -50 ${-half / 2} -52 0 -52 C ${half / 2} -52 ${half} -50 ${half} -22 L ${half} 0 Z`;
  const inner = `M ${-half + 7} -4 L ${-half + 7} -22 C ${-half + 7} -43 ${-half / 2} -45 0 -45 C ${half / 2} -45 ${half - 7} -43 ${half - 7} -22 L ${half - 7} -4 Z`;
  return (
    <g>
      <path d={dome} fill={crust} />
      <path d={inner} fill={crumb} />
      <path d={`M ${-half + 24} -38 C ${-half / 2} -44 ${half / 3} -44 ${half - 40} -39`} stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.3" />
      {bread.seeds &&
        [-70, -38, -6, 28, 62].map((x, i) => (
          <ellipse key={x} cx={x} cy={-30 + (i % 2) * 6} rx={3.4} ry={1.6} fill={shade(crust, -34)} transform={`rotate(${i * 25 - 40} ${x} ${-30 + (i % 2) * 6})`} />
        ))}
    </g>
  );
}

export function Filling({ spec }) {
  const { kind, color } = spec;
  const stroke = shade(color, -42);
  switch (kind) {
    case 'cheese':
      return (
        <g>
          <path d={`M ${-HALF - 8} -12 L ${HALF + 8} -12 L ${HALF + 8} -3 L ${HALF - 2} -3 L ${HALF - 6} 4 L ${HALF - 14} -3 L ${-HALF - 8} -3 Z`} fill={color} stroke={stroke} strokeWidth="1.2" strokeLinejoin="round" />
          {[-70, -20, 44, 90].map((x, i) => (
            <ellipse key={x} cx={x} cy={-7.5 + (i % 2)} rx={4.5} ry={2} fill={stroke} opacity="0.28" />
          ))}
        </g>
      );
    case 'slices':
      return (
        <g>
          <path d={ruffle(-HALF - 6, HALF + 6, -11, 0, 3.2, 12)} fill={color} stroke={stroke} strokeWidth="1.2" strokeLinejoin="round" />
          <path d={`M ${-HALF + 10} -7${wave(-HALF + 10, HALF - 10, -7, 1.4, 10)}`} stroke={shade(color, 28)} strokeWidth="1.6" fill="none" opacity="0.7" />
        </g>
      );
    case 'bacon':
      return (
        <g>
          <path d={ruffle(-HALF - 4, HALF + 4, -9, 0, 3.4, 9)} fill={color} stroke={shade(color, -50)} strokeWidth="1.2" strokeLinejoin="round" />
          <path d={`M ${-HALF + 8} -5${wave(-HALF + 8, HALF - 8, -5, 2.2, 9)}`} stroke="#FFE8DC" strokeWidth="2.4" fill="none" opacity="0.85" />
        </g>
      );
    case 'egg':
      return (
        <g>
          {[-90, -45, 0, 45, 90].map((x) => (
            <g key={x}>
              <ellipse cx={x} cy={-7} rx={25} ry={7} fill="#ffffff" stroke="#d6dbe3" strokeWidth="1.2" />
              <ellipse cx={x} cy={-7} rx={10} ry={4.2} fill="#F2A81D" />
              <ellipse cx={x - 2.5} cy={-8.2} rx={3.2} ry={1.4} fill="#FFD36B" />
            </g>
          ))}
        </g>
      );
    case 'tomato':
      return (
        <g>
          {[-92, -46, 0, 46, 92].map((x) => (
            <g key={x}>
              <ellipse cx={x} cy={-7} rx={24} ry={6.8} fill={color} stroke="#B72A2A" strokeWidth="1.2" />
              <ellipse cx={x} cy={-7.4} rx={15} ry={3.6} fill="#F26A5E" />
              <circle cx={x - 6} cy={-7} r={1.2} fill="#FBD38A" />
              <circle cx={x + 5} cy={-7.6} r={1.2} fill="#FBD38A" />
            </g>
          ))}
        </g>
      );
    case 'cucumber':
      return (
        <g>
          {[-96, -64, -32, 0, 32, 64, 96].map((x) => (
            <g key={x}>
              <ellipse cx={x} cy={-4.5} rx={16} ry={4.6} fill={color} stroke="#5E9E3A" strokeWidth="1.2" />
              <ellipse cx={x} cy={-4.8} rx={10.5} ry={2.8} fill="#D6EBB0" />
            </g>
          ))}
        </g>
      );
    case 'lettuce':
      return (
        <g>
          <path d={ruffle(-HALF - 14, HALF + 14, -14, 0, 6.5, 9)} fill={color} stroke="#5E9E3A" strokeWidth="1.2" strokeLinejoin="round" />
          <path d={`M ${-HALF} -7${wave(-HALF, HALF, -7, 2.4, 9)}`} stroke="#C2E58F" strokeWidth="2" fill="none" opacity="0.85" />
        </g>
      );
    case 'avocado':
      return (
        <g>
          <rect x={-HALF + 2} y={-10} width={(HALF - 2) * 2} height={10} rx={5} fill="#5E8E2E" />
          <rect x={-HALF + 4} y={-9} width={(HALF - 4) * 2} height={7} rx={3.5} fill={color} />
          <rect x={-HALF + 14} y={-7.5} width={80} height={2.4} rx={1.2} fill="#fff" opacity="0.35" />
        </g>
      );
    case 'fish':
      return (
        <g>
          <path d={ruffle(-HALF - 4, HALF + 4, -10, 0, 2.4, 10)} fill={color} stroke={stroke} strokeWidth="1.2" strokeLinejoin="round" />
          {[-60, -10, 40, 82].map((x) => (
            <path key={x} d={`M ${x} -8 Q ${x + 12} -5 ${x + 26} -8`} stroke="#fff" strokeWidth="1.8" strokeLinecap="round" fill="none" opacity="0.55" />
          ))}
        </g>
      );
    case 'caviar':
      return (
        <g>
          {Array.from({ length: 22 }, (_, i) => {
            const x = -HALF + 8 + i * 10.2;
            const y = -5.5 - (i % 3) * 1.4;
            return (
              <g key={i}>
                <circle cx={x} cy={y} r={3.4} fill={color} stroke="#B32710" strokeWidth="0.8" />
                <circle cx={x - 1} cy={y - 1.1} r={1} fill="#fff" opacity="0.7" />
              </g>
            );
          })}
        </g>
      );
    case 'sauce':
      return (
        <g>
          <path d={`M ${-HALF + 8} -4${wave(-HALF + 8, HALF - 8, -4, 2.4, 14)}`} stroke={stroke} strokeWidth="6.6" strokeLinecap="round" fill="none" />
          <path d={`M ${-HALF + 8} -4${wave(-HALF + 8, HALF - 8, -4, 2.4, 14)}`} stroke={color} strokeWidth="5" strokeLinecap="round" fill="none" />
        </g>
      );
    default:
      return (
        <g>
          <rect x={-HALF + 2} y={-8} width={(HALF - 2) * 2} height={8} rx={4} fill={color} stroke={stroke} strokeWidth="1" />
          <rect x={-HALF + 16} y={-6.4} width={70} height={1.8} rx={0.9} fill="#fff" opacity="0.4" />
        </g>
      );
  }
}

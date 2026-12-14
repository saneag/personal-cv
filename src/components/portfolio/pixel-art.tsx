interface Props {
  rows: string[];
  palette: Record<string, string>;
  px: number;
  className?: string;
  style?: React.CSSProperties;
}

export function PixelArt({ rows, palette, px, className, style }: Props) {
  return (
    <svg
      className={className}
      style={style}
      width={rows[0].length * px}
      height={rows.length * px}
      viewBox={`0 0 ${rows[0].length} ${rows.length}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {rows.flatMap((row, y) =>
        [...row].map((ch, x) =>
          palette[ch] ? (
            <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={palette[ch]} />
          ) : null,
        ),
      )}
    </svg>
  );
}

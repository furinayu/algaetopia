/** Small re-usable HUD ornaments for cards / panels. */

export function CornerBracketsLite({ accent = "#25fff6", inset = 6, size = 10 }: { accent?: string; inset?: number; size?: number }) {
  const positions = [
    { top: inset, left: inset, borderTop: `1.5px solid ${accent}`, borderLeft: `1.5px solid ${accent}` },
    { top: inset, right: inset, borderTop: `1.5px solid ${accent}`, borderRight: `1.5px solid ${accent}` },
    { bottom: inset, left: inset, borderBottom: `1.5px solid ${accent}`, borderLeft: `1.5px solid ${accent}` },
    { bottom: inset, right: inset, borderBottom: `1.5px solid ${accent}`, borderRight: `1.5px solid ${accent}` },
  ];
  return (
    <>
      {positions.map((s, i) => (
        <span key={i} className="absolute pointer-events-none" style={{ ...s, width: size, height: size }} />
      ))}
    </>
  );
}

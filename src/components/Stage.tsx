import { useEffect, useRef, useState } from "react";

/**
 * Wraps children in a 1920×1080 stage that is uniformly scaled to fit the
 * viewport (preserves aspect ratio, letterbox if needed).
 *
 * We compute the scale in JavaScript instead of using `min(calc(...))`
 * inside `transform`, because some browsers (notably Chrome on macOS)
 * combined the scale poorly with `translate(-50%,-50%)` and pushed
 * the element off-screen.
 */
export function Stage({
  children,
  className,
  background,
  style,
}: {
  children: React.ReactNode;
  className?: string;
  background?: string;
  style?: React.CSSProperties;
}) {
  const [scale, setScale] = useState(1);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function recompute() {
      const W = window.innerWidth;
      const H = window.innerHeight;
      setScale(Math.min(W / 1920, H / 1080));
    }
    recompute();
    window.addEventListener("resize", recompute);
    return () => window.removeEventListener("resize", recompute);
  }, []);

  return (
    <div
      ref={wrapRef}
      className={`relative h-screen w-full overflow-hidden bg-bg0 ${className ?? ""}`}
    >
      <div
        className="absolute left-1/2 top-1/2"
        style={{
          width: 1920,
          height: 1080,
          transform: `translate(-50%, -50%) scale(${scale})`,
          transformOrigin: "center",
          background,
          ...style,
        }}
      >
        {children}
      </div>
    </div>
  );
}

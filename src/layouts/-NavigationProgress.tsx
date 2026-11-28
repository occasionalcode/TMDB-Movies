import { useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";

export default function NavigationProgress() {
  const isLoading = useRouterState({ select: (s) => s.isLoading });
  const [width, setWidth] = useState(0);
  const [opacity, setOpacity] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    let completeTimer: ReturnType<typeof setTimeout>;
    let hideTimer: ReturnType<typeof setTimeout>;

    if (isLoading) {
      setMounted(true);
      setOpacity(1);
      setWidth(0);
      const startTimer = setTimeout(() => setWidth(80), 10);
      return () => clearTimeout(startTimer);
    } else if (mounted) {
      setWidth(100);
      completeTimer = setTimeout(() => setOpacity(0), 150);
      hideTimer = setTimeout(() => {
        setMounted(false);
        setWidth(0);
      }, 450);
    }

    return () => {
      clearTimeout(completeTimer);
      clearTimeout(hideTimer);
    };
  }, [isLoading]);

  if (!mounted) return null;

  return (
    <div
      className="fixed top-0 left-0 z-[9999] h-[2px] bg-green-500 rounded-r-full"
      style={{
        width: `${width}%`,
        opacity,
        transition:
          width === 100
            ? "width 150ms ease-out"
            : width === 0
            ? "none"
            : "width 8s cubic-bezier(0.05, 0.5, 0.1, 1.0)",
      }}
    />
  );
}

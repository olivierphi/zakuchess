import { useEffect } from "preact/hooks";
import { useEffectEvent } from "preact/compat";

export function useOnWindowClick(onWindowClick: (event: MouseEvent) => void) {
  const handleClick = useEffectEvent((event: MouseEvent) => {
    if (event.target instanceof Element) {
      onWindowClick(event);
    }
  });

  useEffect(() => {
    const listener = (event: MouseEvent) => handleClick(event);
    window.addEventListener("click", listener, { capture: true });
    return () => window.removeEventListener("click", listener, { capture: true });
  }, []);
}

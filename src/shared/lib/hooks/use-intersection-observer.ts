import { useEffect, useRef } from 'react';

interface Options {
  onIntersect: () => void;
  enabled?: boolean;
  rootMargin?: string;
  threshold?: number;
}

export function useIntersectionObserver<T extends Element = HTMLDivElement>({
  onIntersect,
  enabled = true,
  rootMargin = '200px',
  threshold = 0,
}: Options) {
  const targetRef = useRef<T | null>(null);
  const callbackRef = useRef(onIntersect);

  useEffect(() => {
    callbackRef.current = onIntersect;
  }, [onIntersect]);

  useEffect(() => {
    if (!enabled || !targetRef.current) return;
    const target = targetRef.current;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) callbackRef.current();
      },
      { rootMargin, threshold },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [enabled, rootMargin, threshold]);

  return targetRef;
}

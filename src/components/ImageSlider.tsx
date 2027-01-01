import React, { useEffect, useRef, useState } from 'react';
import { ChevronsLeftRight } from 'lucide-react';

interface ImageSliderProps {
  highRes: string;
  lowRes: string;
  alt?: string;
  inputLabel?: string;
  outputLabel?: string;
  compareLabel?: string;
  initialAspectRatio?: number;
  /** Lock container aspect ratio so async image loads never trigger CLS. */
  lockAspectRatio?: boolean;
}

/**
 * Interactive before/after comparison slider using clip-path so both layers
 * stay locked to the exact same frame across pointer, touch and keyboard input.
 */
export default function ImageSlider({
  highRes,
  lowRes,
  alt = 'Visual enhancement comparison',
  inputLabel = 'Input',
  outputLabel = 'Enhanced',
  compareLabel,
  initialAspectRatio,
  lockAspectRatio = false,
}: ImageSliderProps) {
  const [sliderPos, setSliderPos] = useState(50);
  const [ratio, setRatio] = useState(initialAspectRatio || 1.5);
  const containerRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const resultLoaded = useRef(false);

  const move = (clientX: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect?.width) return;
    setSliderPos(Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100)));
  };

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement)?.closest('button')) return;
    dragging.current = true;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    move(event.clientX);
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (dragging.current) move(event.clientX);
  };

  const stopDragging = () => {
    dragging.current = false;
  };

  const measure = (img: HTMLImageElement, isResult: boolean) => {
    if (lockAspectRatio) return;
    if (!isResult && resultLoaded.current) return;
    const next = img.naturalWidth / img.naturalHeight;
    if (!next || !Number.isFinite(next)) return;
    if (isResult) resultLoaded.current = true;
    setRatio(Math.max(0.5, Math.min(2.4, next)));
  };

  useEffect(() => {
    resultLoaded.current = false;
    setRatio(initialAspectRatio || 1.5);
    setSliderPos(50);
  }, [highRes, lowRes, initialAspectRatio]);

  return (
    <div className="space-y-2.5">
      <div
        ref={containerRef}
        role="slider"
        tabIndex={0}
        aria-label={compareLabel || `${alt} — drag to compare`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(sliderPos)}
        className="relative w-full overflow-hidden rounded-2xl bg-[#0a0a0a] border border-outline-variant/25 cursor-ew-resize select-none touch-none focus-visible:outline-2 focus-visible:outline-primary"
        style={{ aspectRatio: ratio, maxHeight: '620px' }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={stopDragging}
        onPointerCancel={stopDragging}
        onPointerLeave={stopDragging}
        onKeyDown={(event) => {
          if (event.key === 'ArrowLeft') {
            event.preventDefault();
            setSliderPos((value) => Math.max(0, value - 4));
          }
          if (event.key === 'ArrowRight') {
            event.preventDefault();
            setSliderPos((value) => Math.min(100, value + 4));
          }
        }}
      >
        <img
          src={lowRes}
          alt={`${alt} — original`}
          draggable={false}
          decoding="async"
          fetchPriority="high"
          onLoad={(event) => measure(event.currentTarget, false)}
          className="absolute inset-0 w-full h-full object-contain pointer-events-none select-none"
        />
        <div
          className="absolute inset-0 pointer-events-none select-none"
          style={{ clipPath: `inset(0 0 0 ${sliderPos}%)` }}
        >
          <img
            src={highRes}
            alt={`${alt} — result`}
            draggable={false}
            decoding="async"
            fetchPriority="high"
            onLoad={(event) => measure(event.currentTarget, true)}
            className="absolute inset-0 w-full h-full object-contain pointer-events-none select-none"
          />
        </div>
        <div
          className="absolute inset-y-0 z-20 pointer-events-none border-l-2 border-primary"
          style={{ left: `${sliderPos}%` }}
        />
        <div
          className="absolute inset-y-0 z-20 flex items-center justify-center pointer-events-none"
          style={{ left: `${sliderPos}%`, transform: 'translateX(-50%)' }}
        >
          <div className="w-9 h-9 bg-white rounded-full flex items-center justify-center shadow-[0_6px_20px_rgba(0,0,0,0.45)]">
            <ChevronsLeftRight className="text-black w-4 h-4" />
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSliderPos(100)}
          className="absolute bottom-3 left-3 z-30 bg-black/75 hover:bg-black backdrop-blur-md px-3 py-1 rounded-md text-[10px] uppercase font-bold tracking-widest text-white transition-colors"
        >
          {inputLabel}
        </button>
        <button
          type="button"
          onClick={() => setSliderPos(0)}
          className="absolute bottom-3 right-3 z-30 bg-primary hover:opacity-90 text-on-primary px-3 py-1 rounded-md text-[10px] uppercase font-bold tracking-widest transition-opacity"
        >
          {outputLabel}
        </button>
      </div>
      <div className="flex items-center justify-end gap-2 text-[11px] font-headline">
        <button
          type="button"
          onClick={() => setSliderPos(100)}
          className={`px-2.5 py-1 rounded-md border transition-colors ${
            sliderPos >= 95
              ? 'border-primary bg-primary/15 text-primary font-bold'
              : 'border-outline-variant/25 text-on-surface-variant hover:text-white'
          }`}
        >
          {inputLabel}
        </button>
        <button
          type="button"
          onClick={() => setSliderPos(50)}
          className={`px-2.5 py-1 rounded-md border transition-colors ${
            sliderPos > 5 && sliderPos < 95
              ? 'border-primary bg-primary/15 text-primary font-bold'
              : 'border-outline-variant/25 text-on-surface-variant hover:text-white'
          }`}
        >
          50 / 50
        </button>
        <button
          type="button"
          onClick={() => setSliderPos(0)}
          className={`px-2.5 py-1 rounded-md border transition-colors ${
            sliderPos <= 5
              ? 'border-primary bg-primary/15 text-primary font-bold'
              : 'border-outline-variant/25 text-on-surface-variant hover:text-white'
          }`}
        >
          {outputLabel}
        </button>
      </div>
    </div>
  );
}

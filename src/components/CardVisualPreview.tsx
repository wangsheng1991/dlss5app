import React, { useEffect, useRef, useState } from 'react';
import { ChevronsLeftRight, Maximize2, X } from 'lucide-react';

export interface SplitVisualConfig {
  mode: 'split';
  before: string;
  after: string;
  width: number;
  height: number;
  leftTag: string;
  rightTag: string;
  caption: string;
  disclosure: string;
}

export interface AppUiVisualConfig {
  mode: 'app-ui';
  image: string;
  width: number;
  height: number;
  badge: string;
  caption: string;
  zoomHint: string;
}

export type CardVisualConfig = SplitVisualConfig | AppUiVisualConfig;

interface CardVisualPreviewProps {
  visual: CardVisualConfig;
  alt: string;
  priority?: boolean;
}

/**
 * Zero-CLS 16:9 visual card header supporting:
 * 1. Interactive before/after split preview (hover glide + click toggle, honest disclosure tag)
 * 2. Real app UI screenshot with click-to-zoom lightbox
 */
export default function CardVisualPreview({ visual, alt, priority = false }: CardVisualPreviewProps) {
  const [splitPos, setSplitPos] = useState(50);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const boxRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen]);

  if (visual.mode === 'app-ui') {
    return (
      <>
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          aria-label={`${alt} — ${visual.zoomHint}`}
          className="group relative block w-full aspect-video overflow-hidden rounded-2xl border border-outline-variant/25 bg-[#0b0c10] text-left focus-visible:outline-2 focus-visible:outline-primary"
        >
          <img
            src={visual.image}
            alt={alt}
            width={visual.width}
            height={visual.height}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.02]"
          />
          <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/90 via-black/55 to-transparent pointer-events-none" />
          <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-black/80 backdrop-blur-md border border-white/15 text-[10px] font-headline font-bold text-white/95 group-hover:border-primary/60 group-hover:text-primary transition-colors">
            <Maximize2 className="w-3 h-3" />
            {visual.zoomHint}
          </span>
          <div className="absolute inset-x-3 bottom-2.5 flex items-center gap-2 pointer-events-none">
            <span className="shrink-0 px-2 py-0.5 rounded bg-primary text-on-primary text-[10px] font-headline font-bold uppercase tracking-wider shadow">
              {visual.badge}
            </span>
            <span className="text-[11px] font-medium text-white/95 truncate">
              {visual.caption}
            </span>
          </div>
        </button>

        {lightboxOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={alt}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-[100] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 md:p-8"
          >
            <div
              onClick={e => e.stopPropagation()}
              className="relative max-w-5xl w-full rounded-2xl border border-white/15 bg-[#121318] overflow-hidden shadow-2xl"
            >
              <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-white/10">
                <p className="text-sm font-headline font-bold text-white truncate">{alt}</p>
                <button
                  type="button"
                  onClick={() => setLightboxOpen(false)}
                  aria-label="Close preview"
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <img
                src={visual.image}
                alt={alt}
                width={visual.width}
                height={visual.height}
                className="w-full h-auto max-h-[80vh] object-contain bg-[#0b0c10]"
              />
              <p className="px-4 py-2.5 text-xs text-on-surface-variant border-t border-white/10">
                {visual.caption}
              </p>
            </div>
          </div>
        )}
      </>
    );
  }

  const updateFromClientX = (clientX: number) => {
    const rect = boxRef.current?.getBoundingClientRect();
    if (!rect?.width) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplitPos(Math.max(12, Math.min(88, pct)));
  };

  const cycleSplit = () => {
    setSplitPos(prev => (prev < 30 ? 50 : prev > 70 ? 22 : 78));
  };

  return (
    <button
      ref={boxRef}
      type="button"
      onClick={cycleSplit}
      onPointerMove={e => {
        if (e.pointerType === 'mouse' || e.buttons === 1) updateFromClientX(e.clientX);
      }}
      onPointerLeave={() => setSplitPos(50)}
      aria-label={`${alt} — ${visual.leftTag} / ${visual.rightTag}`}
      className="group relative block w-full aspect-video overflow-hidden rounded-2xl border border-outline-variant/25 bg-[#0a0a0a] cursor-ew-resize select-none text-left focus-visible:outline-2 focus-visible:outline-primary"
    >
      <img
        src={visual.before}
        alt={`${alt} — ${visual.leftTag}`}
        width={visual.width}
        height={visual.height}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        draggable={false}
        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ clipPath: `inset(0 0 0 ${splitPos}%)` }}
      >
        <img
          src={visual.after}
          alt={`${alt} — ${visual.rightTag}`}
          width={visual.width}
          height={visual.height}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          draggable={false}
          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
        />
      </div>

      {/* Glowing split bar + handle */}
      <div
        className="absolute inset-y-0 z-20 border-l-2 border-primary/90 shadow-[0_0_12px_rgba(75,226,119,0.5)] pointer-events-none"
        style={{ left: `${splitPos}%` }}
      />
      <div
        className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 z-20 w-7 h-7 rounded-full bg-white/95 flex items-center justify-center shadow-lg pointer-events-none"
        style={{ left: `${splitPos}%` }}
      >
        <ChevronsLeftRight className="w-3.5 h-3.5 text-black" />
      </div>

      {/* Top Before / After pills */}
      <span className="absolute top-2.5 left-2.5 z-30 px-2 py-0.5 rounded bg-black/75 backdrop-blur-md text-[10px] font-headline font-bold text-white/95 tracking-wide pointer-events-none">
        {visual.leftTag}
      </span>
      <span className="absolute top-2.5 right-2.5 z-30 px-2 py-0.5 rounded bg-primary text-on-primary text-[10px] font-headline font-bold tracking-wide pointer-events-none">
        {visual.rightTag}
      </span>

      {/* Bottom caption + honest disclosure */}
      <div className="absolute inset-x-0 bottom-0 z-20 h-14 bg-gradient-to-t from-black/85 via-black/50 to-transparent pointer-events-none" />
      <div className="absolute inset-x-3 bottom-2 z-30 flex items-center justify-between gap-2 text-[11px] pointer-events-none">
        <span className="text-white/90 font-medium truncate">{visual.caption}</span>
        <span className="shrink-0 px-1.5 py-0.5 rounded bg-white/10 text-[10px] text-white/75 font-semibold">
          {visual.disclosure}
        </span>
      </div>
    </button>
  );
}

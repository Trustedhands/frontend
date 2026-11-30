'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import Image, { type StaticImageData } from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import cleaning from '@/assets/services/cleaning.jpg';
import cooking from '@/assets/services/cooking.jpg';
import driver from '@/assets/services/driver.jpg';
import errands from '@/assets/services/errands.jpg';
import houseHelp from '@/assets/services/house-help.jpg';
import laundry from '@/assets/services/laundry.jpg';
import other from '@/assets/services/other.jpg';
import repairs from '@/assets/services/repairs.jpg';

/**
 * Photos are from Pexels (free for commercial use, no attribution required).
 * `focus` keeps the person in frame when a landscape photo is cropped to a
 * portrait card.
 */
type Photo = { src: StaticImageData; alt: string; focus?: string };

const FALLBACK: Photo = { src: other, alt: 'A man tending to potted plants' };

const PHOTOS: Record<string, Photo> = {
  CLEANING: { src: cleaning, alt: 'A cleaner wiping down a living room table', focus: '55% 50%' },
  COOKING: { src: cooking, alt: 'A cook chopping vegetables in a home kitchen', focus: '42% 50%' },
  ERRANDS: { src: errands, alt: 'A woman picking up groceries in a shop', focus: '45% 40%' },
  REPAIRS: { src: repairs, alt: 'A handyworker drilling into a wall' },
  LAUNDRY: { src: laundry, alt: 'A woman folding clothes on a bed' },
  DRIVER: { src: driver, alt: 'A driver in a suit at the wheel of a car', focus: '72% 50%' },
  HOUSE_HELP: { src: houseHelp, alt: 'A woman playing with a young child at home' },
  OTHER: FALLBACK,
};

export type CarouselService = { key: string; label: string; feeType: string };

function feeLabel(feeType: string) {
  if (feeType === 'MATCH') return 'Long-term match';
  if (feeType === 'EITHER') return 'One-off or long-term';
  return 'One-off visit';
}

/** A horizontally scrolling row of service cards with photos. */
export function ServiceCarousel({ services }: { services: CarouselService[] | undefined }) {
  const track = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  const updateEdges = useCallback(() => {
    const el = track.current;
    if (!el) return;
    setEdges({
      start: el.scrollLeft <= 4,
      end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4,
    });
  }, []);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    updateEdges();
    const ro = new ResizeObserver(updateEdges);
    ro.observe(el);
    return () => ro.disconnect();
  }, [updateEdges, services]);

  const scroll = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector('li');
    const step = card ? card.getBoundingClientRect().width + 16 : el.clientWidth * 0.8;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({ left: dir * step, behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <div className="flex flex-col gap-5">
      <ul
        ref={track}
        onScroll={updateEdges}
        aria-label="Services"
        className="-mx-4 m-0 flex list-none snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto p-0 px-4 pb-1 [scrollbar-width:none] sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:mx-0 lg:scroll-px-0 lg:px-0 [&::-webkit-scrollbar]:hidden"
      >
        {services
          ? services.map((s) => {
              const photo = PHOTOS[s.key] ?? FALLBACK;
              return (
                <li
                  key={s.key}
                  className="w-[72%] flex-none snap-start sm:w-[40%] lg:w-[calc((100%-48px)/4)]"
                >
                  <Link
                    href="/signup"
                    className="group relative block aspect-[4/5] overflow-hidden rounded-[22px] bg-sand text-white no-underline hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cta"
                  >
                    <Image
                      src={photo.src}
                      alt={photo.alt}
                      placeholder="blur"
                      quality={85}
                      sizes="(min-width: 1024px) 285px, (min-width: 640px) 40vw, 72vw"
                      style={{ objectPosition: photo.focus ?? '50% 50%' }}
                      className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-ink/90 via-ink/45 to-transparent"
                    />
                    <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5">
                      <span className="flex flex-col gap-1">
                        <span className="font-display text-[22px] leading-tight font-extrabold tracking-[-0.02em]">
                          {s.label}
                        </span>
                        <span className="text-[13px] font-semibold text-white/80">
                          {feeLabel(s.feeType)}
                        </span>
                      </span>
                      <span
                        aria-hidden="true"
                        className="flex size-10 flex-none items-center justify-center rounded-full bg-white text-ink transition-colors group-hover:bg-cta group-hover:text-white"
                      >
                        <ChevronRight size={20} />
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })
          : Array.from({ length: 4 }, (_, i) => (
              <li
                key={i}
                aria-hidden="true"
                className="aspect-[4/5] w-[72%] flex-none animate-pulse rounded-[22px] bg-sand sm:w-[40%] lg:w-[calc((100%-48px)/4)]"
              />
            ))}
      </ul>

      {services && services.length > 1 && (
        <div className="flex items-center justify-end gap-2">
          <ArrowButton label="Previous services" disabled={edges.start} onClick={() => scroll(-1)}>
            <ChevronLeft size={20} aria-hidden="true" />
          </ArrowButton>
          <ArrowButton label="Next services" disabled={edges.end} onClick={() => scroll(1)}>
            <ChevronRight size={20} aria-hidden="true" />
          </ArrowButton>
        </div>
      )}
    </div>
  );
}

function ArrowButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="flex size-11 cursor-pointer items-center justify-center rounded-full border border-line bg-white text-ink transition-colors hover:border-ink disabled:cursor-default disabled:opacity-40 disabled:hover:border-line"
    >
      {children}
    </button>
  );
}

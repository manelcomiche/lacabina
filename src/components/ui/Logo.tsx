"use client";

import { useSvgId } from "@/hooks/useSvgId";

// Attitude indicator: the wings are the horizon and break the bezel; the ground is a runway
// drawn as a circuit board. Source drawings live in /brand. Below 48px the simplified mark
// is used, because the traces and ticks blur at favicon sizes.
const LOGO_PLANE = (
  <>
    <path d="M100 54c1.4 0 2.3 1.6 2.6 4.4L105 92h-10l2.4-33.6c.3-2.8 1.2-4.4 2.6-4.4z" />
    <rect x="84" y="83" width="32" height="3.6" rx="1.8" />
    <path d="M0 102.5 90 98.5h20l90 4v3H0z" />
    <rect x="39.5" y="104" width="9" height="9" rx="4.5" />
    <rect x="60" y="104" width="10" height="10" rx="5" />
    <rect x="130" y="104" width="10" height="10" rx="5" />
    <rect x="151.5" y="104" width="9" height="9" rx="4.5" />
    <circle cx="100" cy="103" r="15" />
  </>
);
const LOGO_TRACES = (
  <>
    <path d="M93 122 74 179M90.3 130H32M85.3 145H62l-8 8H48M80.3 160H62" fill="none" />
    <circle cx="32" cy="130" r="3.2" stroke="none" />
    <circle cx="48" cy="153" r="3.2" stroke="none" />
    <circle cx="62" cy="160" r="3.2" stroke="none" />
  </>
);
const LOGO_PLANE_SMALL = (
  <>
    <path d="M16 5.5c.4 0 .6.4.7 1.1l.8 8.4h-3l.8-8.4c.1-.7.3-1.1.7-1.1z" />
    <path d="M0 15.9 14 15.2h4l14 .7v1.1l-14 .3h-4L0 17z" />
    <circle cx="16" cy="16.3" r="3.4" />
  </>
);

export function Logo({ size = 32 }: { size?: number }) {
  const id = useSvgId();
  const face = `${id}-face`;
  const disc = `${id}-disc`;

  if (size < 48) {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
        <defs>
          <clipPath id={face}>
            <circle cx="16" cy="16" r="14" />
          </clipPath>
          <clipPath id={disc}>
            <circle cx="16" cy="16" r="15.3" />
          </clipPath>
        </defs>
        <circle cx="16" cy="16" r="14" fill="#F6EFE1" />
        <g clipPath={`url(#${face})`}>
          <path d="M0 16.6 32 10v7H0z" fill="#E0662B" />
          <rect x="0" y="17.6" width="32" height="14.4" fill="#1F2A44" />
          <path d="M14.6 21 11.5 31M17.4 21l3.1 10" stroke="#D9A43C" strokeWidth="1.3" strokeLinecap="round" />
          <path d="M16 23v1.6M16 26.5v2.5" stroke="#F6EFE1" strokeWidth="1.2" strokeLinecap="round" />
          <g fill="#F6EFE1" stroke="#F6EFE1" strokeWidth="1.4" strokeLinejoin="round">
            {LOGO_PLANE_SMALL}
          </g>
          <g fill="#1F2A44">{LOGO_PLANE_SMALL}</g>
          <path d="M13.6 15.7Q16 13.9 18.4 15.7l-.4.9Q16 15.3 14 16.6z" fill="#F6EFE1" />
        </g>
        <circle cx="16" cy="16" r="14" fill="none" stroke="#1F2A44" strokeWidth="2.6" />
        <path d="M0 16.9h4v.8H0zM28 16.9h4v.8h-4z" fill="#F6EFE1" clipPath={`url(#${disc})`} />
      </svg>
    );
  }

  return (
    <svg width={size} height={size} viewBox="0 0 200 200" aria-hidden="true">
      <defs>
        <clipPath id={face}>
          <circle cx="100" cy="100" r="84" />
        </clipPath>
        <clipPath id={disc}>
          <circle cx="100" cy="100" r="90.5" />
        </clipPath>
      </defs>
      <circle cx="100" cy="100" r="86" fill="#F6EFE1" />
      <g clipPath={`url(#${face})`}>
        <path d="M0 100 200 64v41.5H0z" fill="#E0662B" />
        <rect x="0" y="108.5" width="200" height="92" fill="#1F2A44" />
        <rect x="0" y="105.5" width="200" height="3" fill="#F6EFE1" />
        <g fill="#D9A43C" stroke="#D9A43C" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          {LOGO_TRACES}
          <g transform="matrix(-1 0 0 1 200 0)">{LOGO_TRACES}</g>
        </g>
        <path d="M100 125v4M100 135v6M100 148v9M100 165v14" stroke="#F6EFE1" strokeWidth="2.6" strokeLinecap="round" />
        <g fill="#F6EFE1" stroke="#F6EFE1" strokeWidth="6" strokeLinejoin="round">
          {LOGO_PLANE}
        </g>
        <g fill="#1F2A44">{LOGO_PLANE}</g>
        <path d="M89.5 100.5Q100 92.5 110.5 100.5l-1.8 3.6Q100 98 91.3 104.1z" fill="#F6EFE1" />
        <g fill="#F6EFE1">
          <circle cx="44" cy="108.5" r="1.6" />
          <circle cx="65" cy="109" r="1.8" />
          <circle cx="135" cy="109" r="1.8" />
          <circle cx="156" cy="108.5" r="1.6" />
        </g>
      </g>
      <path
        d="M100 26v15M132 44.6 137.5 35.1M68 44.6 62.5 35.1M155.4 68 164.9 62.5M44.6 68 35.1 62.5"
        stroke="#1F2A44"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <circle cx="100" cy="100" r="86" fill="none" stroke="#1F2A44" strokeWidth="9" />
      <path d="M0 105.5h24v3H0zM176 105.5h24v3h-24z" fill="#F6EFE1" clipPath={`url(#${disc})`} />
    </svg>
  );
}

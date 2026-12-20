import React from 'react';
import { cn } from '@/lib/utils';

export function PrLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('h-8 w-8', className)}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="pr-cyan-orange" x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#36D9F5" />
          <stop offset="62%" stopColor="#36D9F5" />
          <stop offset="100%" stopColor="#FF7139" />
        </linearGradient>
      </defs>
      <polygon
        points="24,3 43,13.5 43,34.5 24,45 5,34.5 5,13.5"
        stroke="url(#pr-cyan-orange)"
        strokeWidth="2.2"
        fill="rgba(20, 36, 59, 0.55)"
      />
      <path
        d="M15 32V16H22.5C25.5 16 27.5 17.7 27.5 20.5C27.5 23.3 25.5 25 22.5 25H15"
        stroke="#E9F4FF"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M27.5 32V16H33.5C35.8 16 37.5 17.4 37.5 19.7C37.5 21.8 36 23.2 33.8 23.5L38 32"
        stroke="#36D9F5"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="24" cy="9" r="1.8" fill="#FF7139" />
    </svg>
  );
}

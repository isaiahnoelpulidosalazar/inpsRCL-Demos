import type { SVGProps } from 'react';

export function BrandMark({ className = 'h-7 w-7', ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <rect width="64" height="64" rx="14" fill="#0F172A" />
      <rect x="14" y="14" width="18" height="36" rx="5" stroke="#FFFFFF" strokeWidth="5" />
      <path
        d="M32 23H45C47.7614 23 50 25.2386 50 28V36C50 38.7614 47.7614 41 45 41H32"
        stroke="#FFFFFF"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M32 23H26C24.3431 23 23 24.3431 23 26V38C23 39.6569 24.3431 41 26 41H32"
        stroke="#2563EB"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </svg>
  );
}

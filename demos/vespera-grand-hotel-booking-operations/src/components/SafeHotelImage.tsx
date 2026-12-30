import { useState } from 'react';
import { Building2 } from 'lucide-react';

interface SafeHotelImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function SafeHotelImage({ src, alt, className = '', fallbackTitle }: SafeHotelImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-200 via-slate-100 to-teal-50 dark:from-slate-800 dark:via-slate-900 dark:to-teal-950 text-slate-500 dark:text-slate-400 ${className}`}
      >
        <Building2 className="w-8 h-8 mb-2 opacity-60" strokeWidth={1.5} />
        {fallbackTitle && (
          <span className="text-xs font-medium tracking-wide">{fallbackTitle}</span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

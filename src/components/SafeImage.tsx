import { useState } from 'react';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel: string;
  fallbackIcon?: string;
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackLabel,
  fallbackIcon = 'person',
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    const initials = fallbackLabel
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('');

    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center bg-dark-primary-soft text-dark-primary border border-dark-outline-variant select-none ${className}`}
      >
        {initials ? (
          <span className="font-headline font-bold text-base tracking-tight">{initials}</span>
        ) : (
          <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
            {fallbackIcon}
          </span>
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

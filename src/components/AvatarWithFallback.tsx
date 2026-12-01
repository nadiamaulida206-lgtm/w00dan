import { useState } from 'react';

interface AvatarWithFallbackProps {
  src: string;
  name: string;
  className?: string;
}

export function AvatarWithFallback({
  src,
  name,
  className = 'w-9 h-9',
}: AvatarWithFallbackProps) {
  const [failed, setFailed] = useState(false);
  const initials = name
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  if (failed) {
    return (
      <div
        className={`${className} rounded-full bg-[#0F214D] text-white flex items-center justify-center text-xs font-semibold shrink-0 border border-white/20`}
        aria-label={name}
      >
        {initials}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} rounded-full object-cover shrink-0 border border-[#0B1530]/10`}
    />
  );
}

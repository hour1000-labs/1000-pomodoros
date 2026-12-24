import { getPublicAssetPath } from '@/lib/site';
import { cn } from '@/lib/utils';

export function Companion({
  mood = 'rest',
  className,
}: {
  mood?: 'rest' | 'focus' | 'cheers' | 'medal';
  className?: string;
}) {
  return (
    <img
      src={getPublicAssetPath(`companion-${mood === 'focus' ? 'rest' : mood}.svg`)}
      alt=""
      aria-hidden="true"
      width={340}
      height={300}
      className={cn(
        'pointer-events-none h-auto max-w-full select-none',
        mood === 'focus' && 'companion-focus',
        (mood === 'cheers' || mood === 'medal') && 'companion-reward',
        className
      )}
    />
  );
}

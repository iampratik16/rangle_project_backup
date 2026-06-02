import type { ReactNode } from 'react';

interface Props {
  variant?: 'primary' | 'secondary';
  onClick?: () => void;
  children: ReactNode;
}

export default function AtelierButton({ variant = 'primary', onClick, children }: Props) {
  const base = 'rounded-full px-5 py-2 text-[13px] font-semibold transition-all duration-100 active:scale-[0.98] cursor-pointer';
  const styles = variant === 'primary'
    ? 'bg-ink-900 text-ivory-50 hover:bg-ink-800'
    : 'border border-border2 text-ink-900 bg-transparent hover:bg-ivory-100';

  return (
    <button
      onClick={onClick}
      className={`${base} ${styles}`}
      style={{ fontFamily: 'Inter Tight, sans-serif' }}
    >
      {children}
    </button>
  );
}

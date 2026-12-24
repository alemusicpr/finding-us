"use client";

type Props = {
  label: string;
  onBack: () => void;
};

export function BackButton({ label, onBack }: Props) {
  return (
    <button type="button" className="back-arrow" aria-label={label} onClick={onBack}>
      <svg viewBox="0 0 24 24" aria-hidden="true" className="back-arrow-icon">
        <path d="M15 5.5 8.5 12 15 18.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}

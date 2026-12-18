interface SpinnerProps { size?: 'sm' | 'md' | 'lg' }

export function Spinner({ size = 'md' }: SpinnerProps) {
  const s = { sm: 'w-4 h-4', md: 'w-8 h-8', lg: 'w-12 h-12' }[size];
  return (
    <div
      className={`${s} rounded-full border-2 border-[#2A2A2A] border-t-[#C9A050] animate-spin`}
      role="status"
      aria-label="Loading"
    />
  );
}

export function PageSpinner() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center bg-[#0A0A0A]">
      <div className="flex flex-col items-center gap-4">
        <Spinner size="lg" />
        <p className="text-[#6B6B6B] text-sm tracking-widest uppercase">Loading</p>
      </div>
    </div>
  );
}

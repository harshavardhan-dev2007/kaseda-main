export default function Loading() {
  return (
    <div className="w-full h-screen bg-kaseda-black flex items-center justify-center">
      <div className="flex flex-col items-center gap-6">
        <div className="w-12 h-12 border-t-2 border-kaseda-accent rounded-full animate-spin"></div>
        <p className="font-[var(--font-outfit)] text-kaseda-silver tracking-[0.3em] uppercase text-xs animate-pulse">
          Loading Collection...
        </p>
      </div>
    </div>
  );
}

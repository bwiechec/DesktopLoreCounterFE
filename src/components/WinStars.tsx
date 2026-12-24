interface WinStarsProps {
  bestOf: 1 | 3 | 5;
  wins: number;
  interactive?: boolean;
  onToggle?: () => void;
}

export function WinStars({
  bestOf,
  wins,
  interactive = false,
  onToggle,
}: WinStarsProps) {
  const needed = Math.ceil(bestOf / 2);

  return (
    <div
      className="flex items-center gap-1"
      aria-label={`Wygrane: ${wins} z ${needed}`}
    >
      {Array.from({ length: needed }, (_, idx) => {
        const filled = idx < wins;
        const star = (
          <span
            className={`text-lg leading-none transition ${
              filled ? "text-amber-400 drop-shadow-xs" : "text-slate-600"
            }`}
          >
            {filled ? "★" : "☆"}
          </span>
        );

        if (!interactive) {
          return <span key={idx}>{star}</span>;
        }

        return (
          <button
            key={idx}
            type="button"
            onClick={onToggle}
            title="Zaznacz / zdejmij wygraną (np. po poddaniu)"
            className="cursor-pointer rounded p-0.5 hover:scale-110 focus:outline-none"
          >
            {star}
          </button>
        );
      })}
    </div>
  );
}

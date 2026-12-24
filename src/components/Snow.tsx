const FLAKES = Array.from({ length: 22 }, (_, index) => ({
  left: `${(index * 47) % 100}%`,
  delay: `${(index % 8) * 0.45}s`,
  duration: `${7 + (index % 6)}s`,
  size: `${4 + (index % 4) * 2}px`,
  opacity: 0.45 + (index % 5) * 0.1,
}));

export function Snow() {
  return (
    <div className="snow" aria-hidden="true">
      {FLAKES.map((flake, index) => (
        <i
          key={index}
          style={{
            left: flake.left,
            animationDelay: flake.delay,
            animationDuration: flake.duration,
            width: flake.size,
            height: flake.size,
            opacity: flake.opacity,
          }}
        />
      ))}
    </div>
  );
}

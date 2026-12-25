export function KnuckleDivider() {
  return (
    <div
      aria-hidden="true"
      className="flex items-center justify-center gap-2"
    >
      {Array.from({ length: 4 }, (_, index) => (
        <span
          className="block h-8 w-2 bg-paper"
          key={index}
        />
      ))}
    </div>
  );
}

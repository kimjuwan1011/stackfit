/** 내용이 들어올 때 푸터가 화면 안에서 밀리지 않도록 화면 높이만큼 자리를 잡아 둔다. */
export function Skeleton({ label }: { label: string }) {
  return (
    <div role="status" className="min-h-dvh animate-pulse space-y-4">
      <span className="sr-only">{label}</span>
      <div className="h-8 w-2/3 rounded-md bg-line" />
      <div className="h-20 rounded-md bg-line/60" />
      <div className="h-64 rounded-md bg-line/60" />
    </div>
  );
}

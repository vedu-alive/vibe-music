import { cn } from "@/lib/utils";

const UnreadBadge = ({ count, className }: { count: number; className?: string }) => {
  if (count === 0) return null;
  return (
    <span
      className={cn(
        "flex h-[1.125rem] min-w-[1.125rem] shrink-0 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold leading-none text-white",
        className
      )}
    >
      {count > 99 ? "99+" : count}
      <span className="sr-only"> unread</span>
    </span>
  );
};

export default UnreadBadge;

const FeaturedGridSkeleton = () => (
  <div className="mb-10">
    <div className="skeleton mb-4 h-7 w-36" />
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 overflow-hidden rounded-xl bg-white/[0.03]">
          <div className="skeleton size-16 shrink-0 rounded-none sm:size-[4.5rem]" />
          <div className="flex-1 space-y-2 pr-4">
            <div className="skeleton h-3.5 w-3/4" />
            <div className="skeleton h-3 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  </div>
);
export default FeaturedGridSkeleton;

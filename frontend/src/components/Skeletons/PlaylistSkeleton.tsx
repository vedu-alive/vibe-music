const PlaylistSkeleton = () =>
  Array.from({ length: 5 }).map((_, i) => (
    <div key={i} className="flex items-center gap-3 rounded-xl p-2">
      <div className="skeleton size-12 shrink-0 rounded-lg" />
      <div className="hidden min-w-0 flex-1 space-y-2 md:block">
        <div className="skeleton h-3.5 w-3/4" />
        <div className="skeleton h-3 w-1/2" />
      </div>
    </div>
  ));
export default PlaylistSkeleton;

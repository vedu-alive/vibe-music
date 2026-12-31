const SectionGridSkeleton = () => (
  <div className="grid grid-cols-2 gap-1 sm:gap-4 sm:grid-cols-3 xl:grid-cols-5">
    {Array.from({ length: 5 }).map((_, i) => (
      <div key={i} className="p-3">
        <div className="skeleton mb-3 aspect-square w-full rounded-xl" />
        <div className="skeleton mb-2 h-3.5 w-3/4" />
        <div className="skeleton h-3 w-1/2" />
      </div>
    ))}
  </div>
);
export default SectionGridSkeleton;

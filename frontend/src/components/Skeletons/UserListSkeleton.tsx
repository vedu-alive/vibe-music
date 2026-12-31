const UsersListSkeleton = () =>
  Array.from({ length: 4 }).map((_, i) => (
    <div key={i} className="flex items-center gap-3 rounded-xl p-3 md:justify-center lg:justify-start">
      <div className="skeleton size-10 shrink-0 rounded-full" />
      <div className="flex-1 space-y-2 md:hidden lg:block">
        <div className="skeleton h-3.5 w-24" />
        <div className="skeleton h-3 w-32" />
      </div>
    </div>
  ));
export default UsersListSkeleton;

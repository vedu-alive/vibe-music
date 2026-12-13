const MessageSkeleton = () =>
  Array.from({ length: 6 }).map((_, i) => (
    <div key={i} className={`flex items-end gap-2.5 ${i % 2 === 0 ? "flex-row-reverse" : ""}`}>
      <div className="skeleton size-7 shrink-0 rounded-full" />
      <div className={`skeleton h-12 rounded-2xl ${i % 3 === 0 ? "w-48" : "w-64"}`} />
    </div>
  ));
export default MessageSkeleton;

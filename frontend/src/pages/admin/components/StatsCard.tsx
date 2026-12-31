type StatsCardProps = {
  icon: React.ElementType;
  label: string;
  value: string;
  gradient: string;
};

const StatsCard = ({ icon: Icon, label, value, gradient }: StatsCardProps) => {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.035] p-4 sm:p-5 backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:border-white/[0.12]">
      <div
        className={`absolute -right-8 -top-8 size-28 rounded-full bg-gradient-to-br ${gradient} opacity-20 blur-2xl transition-opacity group-hover:opacity-35`}
        aria-hidden
      />
      <div className="relative flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-4">
        <div className={`flex size-12 items-center justify-center rounded-xl bg-gradient-to-br ${gradient} shadow-lg`}>
          <Icon className="size-6 text-white" />
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-stone-400">{label}</p>
          <p className="heading-display mt-0.5 text-3xl font-semibold text-white">{value}</p>
        </div>
      </div>
    </div>
  );
};
export default StatsCard;

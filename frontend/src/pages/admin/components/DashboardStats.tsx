
import { Disc3, ListMusic, Mic2, Users2 } from "lucide-react";
import StatsCard from "./StatsCard";
import { useMusicStore } from "@/store/useMusicStore";

const DashboardStats = () => {
  const { stats } = useMusicStore();

  const statsData = [
    {
      icon: ListMusic,
      label: "Total Songs",
      value: stats.totalSongs.toString(),
      gradient: "from-saffron-300 to-orange-500",
    },
    {
      icon: Disc3,
      label: "Total Albums",
      value: stats.totalAlbums.toString(),
      gradient: "from-orange-400 to-rose-500",
    },
    {
      icon: Mic2,
      label: "Total Artists",
      value: stats.totalArtists.toString(),
      gradient: "from-rose-400 to-fuchsia-600",
    },
    {
      icon: Users2,
      label: "Total Users",
      value: stats.totalUsers.toLocaleString(),
      gradient: "from-amber-300 to-rose-400",
    },
  ];

  return (
    <div className="mb-8 grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {statsData.map((stat) => (
        <StatsCard
          key={stat.label}
          icon={stat.icon}
          label={stat.label}
          value={stat.value}
          gradient={stat.gradient}
        />
      ))}
    </div>
  );
};
export default DashboardStats;
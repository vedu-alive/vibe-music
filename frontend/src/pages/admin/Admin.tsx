import { useAuthStore } from "@/store/useAuthStore";
import AdminHeader from "./components/header";
import DashboardStats from "./components/DashboardStats";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Disc3, Music, ShieldAlert } from "lucide-react";
import SongsTabContent from "./components/SongsTabContent";
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useMusicStore } from "@/store/useMusicStore";
import AlbumsTabContent from "./components/AlbumsTabContent";

const tabTrigger =
  "gap-2 rounded-full px-5 py-2 text-sm font-medium text-stone-400 transition-all data-[state=active]:bg-white data-[state=active]:text-ink-950 data-[state=active]:shadow";

const Admin = () => {
  const { isAdmin, isLoading } = useAuthStore();
  const refreshAdminData = useMusicStore((s) => s.refreshAdminData);

  useEffect(() => {
    if (isAdmin) refreshAdminData();
  }, [isAdmin, refreshAdminData]);

  if (!isAdmin && !isLoading) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-4 bg-ink-950 text-stone-100">
        <ShieldAlert className="size-10 text-saffron-400" />
        <p className="heading-display text-2xl font-semibold">Not authorized</p>
        <p className="text-sm text-stone-400">This area is only for administrators.</p>
        <Link to="/" className="btn-brand mt-2 rounded-full px-6 py-2.5 text-sm">
          Back to home
        </Link>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-ink-950 text-stone-100">
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute -left-40 -top-40 size-[36rem] rounded-full bg-saffron-500/10 blur-[120px]" />
        <div className="absolute -right-40 top-20 size-[30rem] rounded-full bg-rose-600/10 blur-[120px]" />
      </div>
      <div className="relative mx-auto max-w-7xl px-5 py-8 sm:px-8">
        <AdminHeader />
        <DashboardStats />
        <Tabs defaultValue="songs" className="space-y-6">
          <TabsList className="h-auto rounded-full border border-white/[0.07] bg-white/[0.04] p-1">
            <TabsTrigger value="songs" className={tabTrigger}>
              <Music className="size-4" /> Songs
            </TabsTrigger>
            <TabsTrigger value="albums" className={tabTrigger}>
              <Disc3 className="size-4" /> Albums
            </TabsTrigger>
          </TabsList>
          <TabsContent value="songs">
            <SongsTabContent />
          </TabsContent>
          <TabsContent value="albums">
            <AlbumsTabContent />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Admin;

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Music } from "lucide-react";
import SongsTable from "./SongsTable";
import AddSongDialog from "./AddSongDialog";


const SongsTabContent = () => {
  return (
    <Card className="rounded-2xl border-white/[0.07] bg-white/[0.035] backdrop-blur-xl">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="heading-display flex items-center gap-2 text-xl font-semibold">
              <Music className="size-5 text-saffron-400" />
              Songs Library
            </CardTitle>
            <CardDescription className="text-stone-400">Manage your music tracks</CardDescription>
          </div>
          <AddSongDialog />
        </div>
      </CardHeader>
      <CardContent>
        <SongsTable />
      </CardContent>
    </Card>
  );
};
export default SongsTabContent;

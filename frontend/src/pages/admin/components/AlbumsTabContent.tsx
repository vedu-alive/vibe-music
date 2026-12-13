import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Library } from "lucide-react";
import AlbumsTable from "./AlbumsTable";
import AddAlbumDialog from "./AddAlbumDialog";


const AlbumsTabContent = () => {
  return (
    <Card className="rounded-2xl border-white/[0.07] bg-white/[0.035] backdrop-blur-xl">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="heading-display flex items-center gap-2 text-xl font-semibold">
              <Library className="h-5 w-5 text-saffron-400" />
              Albums Library
            </CardTitle>
            <CardDescription className="text-stone-400">Manage your album collection</CardDescription>
          </div>
          <AddAlbumDialog />
        </div>
      </CardHeader>

      <CardContent>
        <AlbumsTable />
      </CardContent>
    </Card>
  );
};
export default AlbumsTabContent;

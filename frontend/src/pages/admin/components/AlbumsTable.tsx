import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useMusicStore } from "@/store/useMusicStore";
import { Calendar, Music, Trash2 } from "lucide-react";

const AlbumsTable = () => {
  const { albums, deleteAlbum } = useMusicStore();

  return (
    <Table className="min-w-[36rem]">
      <TableHeader>
        <TableRow className="border-white/[0.06] hover:bg-white/[0.03]">
          <TableHead className="w-[50px]"></TableHead>
          <TableHead>Title</TableHead>
          <TableHead>Artist</TableHead>
          <TableHead>Release Year</TableHead>
          <TableHead>Songs</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {albums.map((album) => (
          <TableRow key={album._id} className="border-white/[0.06] hover:bg-white/[0.03]">
            <TableCell>
              <img
                src={album.imageUrl}
                alt={album.title}
                className="size-11 max-w-none rounded-lg object-cover shadow-md"
              />
            </TableCell>
            <TableCell className="font-semibold text-white">{album.title}</TableCell>
            <TableCell>{album.artist}</TableCell>
            <TableCell>
              <span className="inline-flex items-center gap-1 text-stone-400">
                <Calendar className="h-4 w-4" />
                {album.releaseYear ?? "—"}
              </span>
            </TableCell>
            <TableCell>
              <span className="inline-flex items-center gap-1 text-stone-400">
                <Music className="h-4 w-4" />
                {album.songs.length} songs
              </span>
            </TableCell>
            <TableCell className="text-right">
              <div className="flex gap-2 justify-end">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    window.confirm(`Delete "${album.title}" and all of its songs?`) &&
                    deleteAlbum(album._id)
                  }
                  aria-label={`Delete ${album.title}`}
                  className="rounded-full text-rose-400 hover:bg-rose-400/10 hover:text-rose-300"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};
export default AlbumsTable;

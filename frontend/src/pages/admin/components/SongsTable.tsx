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
import { Calendar, Trash2 } from "lucide-react";

const SongsTable = () => {
  const { songs, isSongsLoading, songsError, deleteSong } = useMusicStore();

  if (isSongsLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-stone-400">Loading songs...</div>
      </div>
    );
  }

  if (songsError) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-rose-400">{songsError}</div>
      </div>
    );
  }

  return (
    <Table className="min-w-[36rem]">
      <TableHeader>
        <TableRow className="border-white/[0.06] hover:bg-white/[0.03]">
          <TableHead className="w-[50px]"></TableHead>
          <TableHead>Title</TableHead>
          <TableHead>Artist</TableHead>
          <TableHead>Release Date</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>

      <TableBody>
        {songs.map((song) => (
          <TableRow key={song._id} className="border-white/[0.06] hover:bg-white/[0.03]">
            <TableCell>
              <img
                src={song.imageUrl}
                alt={song.title}
                className="size-11 max-w-none rounded-lg object-cover shadow-md"
              />
            </TableCell>
            <TableCell className="font-semibold text-white">{song.title}</TableCell>
            <TableCell>{song.artist}</TableCell>
            <TableCell>
              <span className="inline-flex items-center gap-1 text-stone-400">
                <Calendar className="h-4 w-4" />
                {song.createdAt.split("T")[0]}
              </span>
            </TableCell>

            <TableCell className="text-right">
              <div className="flex gap-2 justify-end">
                <Button
                  variant={"ghost"}
                  size={"sm"}
                  className="rounded-full text-rose-400 hover:bg-rose-400/10 hover:text-rose-300"
                  onClick={() => window.confirm(`Delete "${song.title}"?`) && deleteSong(song._id)}
                  aria-label={`Delete ${song.title}`}
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};
export default SongsTable;

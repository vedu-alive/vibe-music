import SectionGridSkeleton from "@/components/Skeletons/SectionGridSkeleton";
import { Song } from "@/types";
import { ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import SongCardGrid from "./SongCardGrid";

type Props = {
  title: string;
  subtitle?: string;
  songs: Song[];
  loading: boolean;
  error: string | null;
  showAllLink?: boolean;
};

const SectionGrid = ({ loading, songs, title, subtitle, error, showAllLink = true }: Props) => {
  return (
    <section className="mb-10">
      <div className="mb-3 flex items-end justify-between gap-4 px-1">
        <div>
          <h2 className="section-title">{title}</h2>
          {subtitle && <p className="mt-1 text-sm text-stone-400">{subtitle}</p>}
        </div>
        {showAllLink && (
          <Link
            to="/browse"
            className="group inline-flex shrink-0 items-center gap-0.5 text-xs font-semibold uppercase tracking-wider text-stone-400 transition-colors hover:text-saffron-300"
          >
            Show all
            <ChevronRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        )}
      </div>
      {error ? (
        <p className="text-rose-400">{error}</p>
      ) : loading ? (
        <SectionGridSkeleton />
      ) : songs.length === 0 ? (
        <p className="px-1 text-stone-400">No songs yet.</p>
      ) : (
        <div className="-mx-3">
          <SongCardGrid songs={songs} />
        </div>
      )}
    </section>
  );
};

export default SectionGrid;

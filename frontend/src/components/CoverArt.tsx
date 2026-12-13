import { cn } from "@/lib/utils";
import { Music2 } from "lucide-react";
import { useEffect, useState } from "react";

type Props = {
  src?: string | null;
  alt: string;
  className?: string;
  imgClassName?: string;
};

//* artwork with a branded fallback when the image is missing or fails to load
const CoverArt = ({ src, alt, className, imgClassName }: Props) => {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);

  return (
    <div className={cn("relative overflow-hidden bg-ink-800", className)}>
      {src && !failed ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onError={() => setFailed(true)}
          className={cn("h-full w-full object-cover", imgClassName)}
        />
      ) : (
        <div
          role="img"
          aria-label={alt}
          className="flex h-full w-full items-center justify-center bg-gradient-to-br from-saffron-400/30 via-orange-600/20 to-rose-600/30"
        >
          <Music2 className="size-1/3 text-white/70" aria-hidden />
        </div>
      )}
    </div>
  );
};

export default CoverArt;

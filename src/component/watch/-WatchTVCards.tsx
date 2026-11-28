import { Link } from "@tanstack/react-router";
import { HeartCrack, Star } from "lucide-react";
import { TVResult } from "@/types/tmdb-types";
import MovieImage from "../-MovieImage";

type WatchTVCardsTypes = {
  show: TVResult;
};

export function WatchTVCards({ show }: WatchTVCardsTypes) {
  const year = show.first_air_date ? show.first_air_date.slice(0, 4) : null;

  return (
    <Link
      to="/tvInfo/$tvId"
      params={{ tvId: show.id.toString() }}
      className="flex gap-3 p-2 rounded-xl hover:bg-white/5 transition-colors group"
    >
      {/* Poster */}
      <div className="relative w-24 h-36 flex-shrink-0 rounded-lg overflow-hidden bg-gray-800">
        {show.poster_path || show.backdrop_path ? (
          <MovieImage
            className="object-cover w-full h-full"
            imgLink={`${show.poster_path || show.backdrop_path}`}
            alt={show.name}
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-tr from-red-600 to-purple-500 flex items-center justify-center">
            <HeartCrack className="text-white size-4" />
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex flex-col justify-center gap-1 min-w-0">
        <p className="text-white text-sm font-medium leading-snug line-clamp-2 group-hover:text-green-400 transition-colors">
          {show.name}
        </p>
        <div className="flex items-center gap-2 text-xs text-gray-500">
          {year && <span>{year}</span>}
          {show.vote_average > 0 && (
            <>
              {year && <span>•</span>}
              <span className="flex items-center gap-0.5">
                <Star className="size-3 fill-yellow-400 text-yellow-400" />
                {show.vote_average.toFixed(1)}
              </span>
            </>
          )}
        </div>
      </div>
    </Link>
  );
}

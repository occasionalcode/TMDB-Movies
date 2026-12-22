import { TVResult } from "@/types/tmdb-types";
import { Link } from "@tanstack/react-router";
import { Play, Star, User } from "lucide-react";

type TVCardsTypes = {
  show: TVResult;
};

export function TVCards({ show }: TVCardsTypes) {
  return (
    <Link
      to="/tvInfo/$tvId"
      params={{ tvId: show.id.toString() }}
      className="group flex flex-col gap-2"
    >
      <div className="relative rounded-xl overflow-hidden bg-white/5 aspect-[2/3]">
        {show.poster_path ? (
          <img
            src={`https://image.tmdb.org/t/p/w342${show.poster_path}`}
            alt={show.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : show.backdrop_path ? (
          <img
            src={`https://image.tmdb.org/t/p/w342${show.backdrop_path}`}
            alt={show.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-white/5">
            <User className="size-8 text-gray-600" />
          </div>
        )}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors" />
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          <Play className="size-10 text-white drop-shadow-xl" fill="white" />
        </div>
      </div>
      <div>
        <p className="text-white text-sm font-medium leading-snug line-clamp-1 group-hover:text-red-400 transition-colors">
          {show.name}
        </p>
        <div className="flex items-center gap-1.5 text-xs text-gray-500 mt-0.5">
          {show.first_air_date && <span>{show.first_air_date.slice(0, 4)}</span>}
          {show.vote_average > 0 && (
            <>
              <span>•</span>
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

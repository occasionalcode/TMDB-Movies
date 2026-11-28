import { Link } from "@tanstack/react-router";
import { EyeOff, HeartCrack, Star } from "lucide-react";
import { Result } from "@/types/tmdb-types";
import MovieImage from "../-MovieImage";

type MovieCardsTypes = {
  movie: Result;
};

export function WatchMovieCards({ movie }: MovieCardsTypes) {
  const year = movie.release_date ? new Date(movie.release_date).getFullYear() : null;

  return (
    <Link
      to="/movieInfo/$movieId"
      params={{ movieId: movie.id.toString() }}
      className="flex gap-3 p-2 rounded-xl hover:bg-white/5 transition-colors group"
    >
      {/* Poster */}
      <div className="relative w-24 h-36 flex-shrink-0 rounded-lg overflow-hidden bg-gray-800">
        {movie.adult && (
          <div className="absolute inset-0 backdrop-blur-xl bg-black/50 z-10 flex items-center justify-center">
            <EyeOff className="text-white size-4" />
          </div>
        )}
        {movie.poster_path || movie.backdrop_path ? (
          <MovieImage
            className="object-cover w-full h-full"
            imgLink={`${movie.poster_path || movie.backdrop_path}`}
            alt={movie.title}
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
          {movie.title}
        </p>
        <div className="flex items-center gap-2 text-xs text-gray-500">
          {year && <span>{year}</span>}
          {movie.vote_average > 0 && (
            <>
              {year && <span>•</span>}
              <span className="flex items-center gap-0.5">
                <Star className="size-3 fill-yellow-400 text-yellow-400" />
                {movie.vote_average.toFixed(1)}
              </span>
            </>
          )}
        </div>
      </div>
    </Link>
  );
}

import { TMDBMovies } from "@/types/tmdb-types";

import { GenreDialog } from "./-GenreDialog";
import { MovieCards } from "../-MovieCards";
import Pagination from "../-Pagination";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { useEffect } from "react";

type DiscoverMovieTypes = {
  movies: TMDBMovies;
};

export function DiscoverMovies({ movies }: DiscoverMovieTypes) {
  const { page } = useSearch({ from: "/movies/explore/" });
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [page]);

  return (
    <div className="pb-10 mobileS:px-3 max-w-[1440px] mx-auto">
      <div className="h-full w-full flex justify-between">
        <div className="flex  gap-2">
          <div className="bg-white rounded-full w-2 h-10"></div>
          <h2 className="text-white font-bold  text-2xl lg:text-3xl pb-5">
            Discover
          </h2>
        </div>
        <GenreDialog />
      </div>
      <div className="grid  gap-5 justify-center items-center grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
        {movies.results.map((movie) => (
          <MovieCards key={movie.id} movie={movie} />
        ))}
      </div>
      <Pagination
        handlePageChange={(_, page) => {
          navigate({
            to: "/movies/explore",
            search: (prev) => ({ ...prev, page }),
          });
        }}
        currentPage={page || 1}
        totalPages={movies.total_pages}
      />
    </div>
  );
}

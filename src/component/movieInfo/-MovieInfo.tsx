import { useDiscoverMovies, useMovieDetails } from "@/api/tmdb-fetch";
import MovieImage from "@/component/-MovieImage";
import { Link } from "@tanstack/react-router";
import {
  Play, Check, ThumbsUp, ThumbsDown,
  Star, User, ChevronLeft, ChevronRight, ArrowUp,
} from "lucide-react";
import { useState, useEffect, useRef, useCallback } from "react";
import { Result } from "@/types/tmdb-types";

type MovieInfotype = { id: string };

function getPageItems(current: number, total: number): (number | "...")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i);
  const items: (number | "...")[] = [0];
  if (current > 2) items.push("...");
  for (let i = Math.max(1, current - 1); i <= Math.min(total - 2, current + 1); i++) items.push(i);
  if (current < total - 3) items.push("...");
  items.push(total - 1);
  return items;
}

export function MovieInfo({ id }: MovieInfotype) {
  const movieId = Number(id);
  const { data: movie, isLoading, error } = useMovieDetails(movieId);

  const [activePopover, setActivePopover] = useState<"list" | "like" | "dislike" | null>(null);
  const [castPage, setCastPage] = useState(0);
  const [discoverPage, setDiscoverPage] = useState(2);
  const [allDiscover, setAllDiscover] = useState<Result[]>([]);
  const [showTopBtn, setShowTopBtn] = useState(false);
  const discoverSectionRef = useRef<HTMLElement>(null);
  // mutable refs so the scroll handler never has stale closures
  const discoverPageRef = useRef(2);
  const discoverTotalRef = useRef(500);
  const discoverReadyRef = useRef(false); // gates loading until first real page lands
  const discoverLoadingRef = useRef(false);
  const CAST_PER_PAGE = 8;

  const genres = movie?.genres?.map((g) => g.id);
  const { data: similar } = useDiscoverMovies(genres);
  const { data: discoverData, isFetching: discoverFetching } = useDiscoverMovies(genres, discoverPage);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    setDiscoverPage(2);
    setAllDiscover([]);
    discoverPageRef.current = 2;
    discoverReadyRef.current = false;
    discoverLoadingRef.current = false;
  }, [movieId]);

  useEffect(() => {
    if (!discoverData || !genres) return;
    discoverTotalRef.current = discoverData.total_pages;
    discoverReadyRef.current = true;
    discoverLoadingRef.current = false;
    setAllDiscover((prev) => {
      const existingIds = new Set(prev.map((m) => m.id));
      return [...prev, ...discoverData.results.filter((m) => m.id !== movieId && !existingIds.has(m.id))];
    });
  }, [discoverData]);

  // Single stable scroll handler — set up once, reads refs to avoid stale closures
  useEffect(() => {
    const onScroll = () => {
      if (discoverReadyRef.current && !discoverLoadingRef.current && discoverPageRef.current < discoverTotalRef.current) {
        const distFromBottom = document.documentElement.scrollHeight - (window.scrollY + window.innerHeight);
        if (distFromBottom < 600) {
          discoverLoadingRef.current = true;
          discoverPageRef.current += 1;
          setDiscoverPage(discoverPageRef.current);
        }
      }
      const section = discoverSectionRef.current;
      setShowTopBtn(!!section && section.getBoundingClientRect().top < window.innerHeight);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // callback ref — only here to satisfy the JSX ref type, sentinel is now scroll-driven
  const discoverSentinelRef = useCallback((node: HTMLDivElement | null) => { void node; }, []);

  useEffect(() => {
    if (movie) document.title = `NEFELIX | ${movie.title}`;
    return () => { document.title = "NEFELIX"; };
  }, [movie]);

  useEffect(() => {
    if (activePopover) {
      const timer = setTimeout(() => setActivePopover(null), 2000);
      return () => clearTimeout(timer);
    }
  }, [activePopover]);

  if (isLoading) return <div className="min-h-dvh bg-[#030712]" />;
  if (error)
    return (
      <div className="min-h-dvh bg-[#030712] flex items-center justify-center">
        <p className="text-white">{error.message}</p>
      </div>
    );
  if (!movie) return null;

  const date = new Date(movie.release_date);
  const usRelease = movie.release_dates?.results.find((r) => r.iso_3166_1 === "US");
  const certification = usRelease?.release_dates.find((d) => d.certification)?.certification || "";
  const topCast = movie.credits?.cast?.slice(0, 3).map((c) => c.name).join(", ") || "";
  const director = movie.credits?.crew?.find((c) => c.job === "Director");
  const cast = movie.credits?.cast ?? [];
  const totalCastPages = Math.ceil(cast.length / CAST_PER_PAGE);
  const visibleCast = cast.slice(castPage * CAST_PER_PAGE, (castPage + 1) * CAST_PER_PAGE);

  return (
    <div className="bg-[#030712] min-h-screen w-full text-white pb-20">

      {/* Hero */}
      <div className="relative w-full min-h-[75vh] flex items-end">
        <div className="absolute inset-0 z-0">
          {movie.backdrop_path ? (
            <MovieImage className="w-full h-full object-cover object-center" imgLink={movie.backdrop_path} alt="Backdrop" />
          ) : (
            <div className="w-full h-full bg-[#111827]" />
          )}
        </div>
        <div className="absolute inset-0 z-10 bg-gradient-to-t from-[#030712] via-[#030712]/50 to-black/60 pointer-events-none" />
        <div className="absolute inset-0 z-10 bg-gradient-to-r from-[#030712]/80 via-transparent to-transparent pointer-events-none" />

        <div className="relative z-20 w-full max-w-[1440px] mx-auto px-4 md:px-8 lg:px-16 pb-12 pt-28 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-10">
          <div className="flex flex-col items-center md:flex-row md:items-end md:justify-start gap-8">
            {movie.poster_path && (
              <div className="flex-shrink-0 shadow-2xl rounded-lg overflow-hidden ring-1 ring-white/10">
                <MovieImage imgLink={movie.poster_path} alt="Poster" className="h-52 lg:h-80 aspect-[2/3] object-cover" />
              </div>
            )}
            <div className="flex flex-col gap-4 min-w-0">
              <h1 className="text-4xl lg:text-6xl font-black drop-shadow-2xl tracking-tight leading-none text-center md:text-left">
                {movie.title}
              </h1>
              {movie.tagline && (
                <p className="text-white/50 italic text-sm text-center md:text-left">{movie.tagline}</p>
              )}
              <div className="flex items-center justify-center md:justify-start gap-2 text-sm font-medium text-white/90 flex-wrap">
                {movie.vote_average > 0 && (
                  <span className="flex items-center gap-1 font-bold text-yellow-400">
                    <Star className="size-4 fill-yellow-400" />
                    {movie.vote_average.toFixed(1)}
                  </span>
                )}
                {!isNaN(date.getFullYear()) && <span>{date.getFullYear()}</span>}
                {certification && (
                  <span className="border border-white/40 text-white/80 px-1.5 py-0.5 text-xs rounded-sm">{certification}</span>
                )}
                {movie.runtime > 0 && (
                  <span>{Math.floor(movie.runtime / 60)}h {movie.runtime % 60}m</span>
                )}
                <span className="border border-white/40 text-white/60 px-1 text-[10px] rounded-sm tracking-wider font-bold">HD</span>
                <span className="border border-white/40 text-white/60 px-1 text-[10px] rounded-sm tracking-wider font-bold">AD</span>
              </div>
              <p className="text-base text-white/80 leading-relaxed line-clamp-3 max-w-xl text-center md:text-left">{movie.overview}</p>
              <div className="flex items-center justify-center md:justify-start gap-3 flex-wrap">
                <Link to="/watch/$movieId" params={{ movieId: movie.id.toString() }}
                  className="bg-white text-black hover:bg-white/80 px-7 py-2.5 rounded-md flex gap-2 items-center transition-colors font-bold text-base">
                  <Play className="size-5" fill="black" /> Play
                </Link>
                {(["list", "like", "dislike"] as const).map((type) => (
                  <div key={type} className="relative">
                    <button onClick={() => setActivePopover(type)}
                      className="flex items-center justify-center size-10 rounded-full border-2 border-white/40 bg-black/40 hover:bg-black/60 hover:border-white transition-all backdrop-blur-md"
                      title={type === "list" ? "Add to List" : type === "like" ? "Like" : "Dislike"}>
                      {type === "list" ? <Check className="size-4" /> : type === "like" ? <ThumbsUp className="size-4" /> : <ThumbsDown className="size-4" />}
                    </button>
                    {activePopover === type && (
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 bg-[#1f2937] border border-white/20 text-[11px] text-white rounded-md whitespace-nowrap shadow-xl backdrop-blur-md z-30">
                        Coming Soon
                        <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-[#1f2937]" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="hidden lg:flex flex-col gap-3 w-72 shrink-0 text-sm pb-2">
            {topCast && (
              <p><span className="text-white/50">Cast: </span><span>{topCast}</span><span className="text-white/50 italic">, more</span></p>
            )}
            {director && (
              <p><span className="text-white/50">Director: </span><span>{director.name}</span></p>
            )}
            {movie.genres.length > 0 && (
              <p><span className="text-white/50">Genres: </span><span>{movie.genres.map((g) => g.name).join(", ")}</span></p>
            )}
            {movie.status && (
              <p><span className="text-white/50">Status: </span><span>{movie.status}</span></p>
            )}
          </div>
        </div>
      </div>

      <div className="w-full max-w-[1440px] mx-auto px-4 md:px-8 lg:px-16 flex flex-col gap-12 py-10">

        {/* Cast */}
        {cast.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-2xl text-white">Cast</h3>
              {totalCastPages > 1 && (
                <div className="flex items-center gap-1">
                  <button onClick={() => setCastPage(p => p - 1)} disabled={castPage === 0}
                    className="p-1 rounded-md text-gray-400 disabled:opacity-30 hover:text-white hover:bg-white/10 transition-colors">
                    <ChevronLeft className="size-3.5" />
                  </button>
                  {getPageItems(castPage, totalCastPages).map((item, i) =>
                    item === "..." ? (
                      <span key={`e-${i}`} className="w-6 text-center text-gray-600 text-xs">…</span>
                    ) : (
                      <button key={item} onClick={() => setCastPage(item as number)}
                        className={`w-6 h-6 rounded-md text-xs font-medium transition-colors ${item === castPage ? "bg-white text-black" : "text-gray-400 hover:text-white hover:bg-white/10"}`}>
                        {(item as number) + 1}
                      </button>
                    )
                  )}
                  <button onClick={() => setCastPage(p => p + 1)} disabled={castPage === totalCastPages - 1}
                    className="p-1 rounded-md text-gray-400 disabled:opacity-30 hover:text-white hover:bg-white/10 transition-colors">
                    <ChevronRight className="size-3.5" />
                  </button>
                </div>
              )}
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 md:grid-cols-8 gap-2">
              {visibleCast.map((member) => (
                <div key={member.id} className="rounded-xl overflow-hidden bg-white/5 border border-white/10">
                  {member.profile_path ? (
                    <img src={`https://image.tmdb.org/t/p/w185${member.profile_path}`} alt={member.name}
                      className="w-full aspect-[2/3] object-cover object-top" />
                  ) : (
                    <div className="w-full aspect-[2/3] bg-white/5 flex items-center justify-center">
                      <User className="size-8 text-gray-600" />
                    </div>
                  )}
                  <div className="p-2">
                    <p className="text-white text-xs font-medium leading-tight line-clamp-2">{member.name}</p>
                    <p className="text-gray-500 text-xs leading-tight line-clamp-1 mt-0.5">{member.character}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* More Like This */}
        {similar && similar.results.filter(m => m.id !== movieId).length > 0 && (
          <section>
            <h3 className="font-bold text-2xl text-white mb-4">More Like This</h3>
            <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
              {similar.results.filter(m => m.id !== movieId).slice(0, 12).map(m => (
                <Link key={m.id} to="/movieInfo/$movieId" params={{ movieId: m.id.toString() }}
                  className="group flex flex-col gap-2">
                  <div className="relative rounded-xl overflow-hidden bg-white/5 aspect-[2/3]">
                    {m.poster_path ? (
                      <img src={`https://image.tmdb.org/t/p/w342${m.poster_path}`} alt={m.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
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
                    <p className="text-white text-sm font-medium leading-snug line-clamp-1 group-hover:text-green-400 transition-colors">{m.title}</p>
                    <div className="flex items-center gap-1.5 text-xs text-gray-500 mt-0.5">
                      {m.release_date && <span>{m.release_date.slice(0, 4)}</span>}
                      {m.vote_average > 0 && (
                        <>
                          <span>•</span>
                          <span className="flex items-center gap-0.5">
                            <Star className="size-3 fill-yellow-400 text-yellow-400" />{m.vote_average.toFixed(1)}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Discover More — infinite scroll, same genres, starts at page 2 */}
        {(allDiscover.length > 0 || discoverFetching) && (
          <section ref={discoverSectionRef} className="pt-2">
            <h3 className="font-bold text-2xl text-white mb-4">Discover More</h3>
            <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-x-3 gap-y-8 sm:gap-x-4 sm:gap-y-10">
              {allDiscover.map((m) => (
                <Link key={m.id} to="/movieInfo/$movieId" params={{ movieId: m.id.toString() }}
                  className="group flex flex-col gap-2">
                  <div className="relative rounded-xl overflow-hidden bg-white/5 aspect-[2/3]">
                    {m.poster_path ? (
                      <img src={`https://image.tmdb.org/t/p/w342${m.poster_path}`} alt={m.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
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
                    <p className="text-white text-sm font-medium leading-snug line-clamp-1 group-hover:text-green-400 transition-colors">{m.title}</p>
                    <div className="flex items-center gap-1.5 text-xs text-gray-500 mt-0.5">
                      {m.release_date && <span>{m.release_date.slice(0, 4)}</span>}
                      {m.vote_average > 0 && (
                        <>
                          <span>•</span>
                          <span className="flex items-center gap-0.5">
                            <Star className="size-3 fill-yellow-400 text-yellow-400" />{m.vote_average.toFixed(1)}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
              {discoverFetching && [...Array(6)].map((_, i) => (
                <div key={`sk-${i}`} className="flex flex-col gap-2">
                  <div className="rounded-xl bg-white/5 animate-pulse aspect-[2/3]" />
                  <div className="h-3 bg-white/5 animate-pulse rounded w-3/4" />
                  <div className="h-3 bg-white/5 animate-pulse rounded w-1/2" />
                </div>
              ))}
            </div>
            <div ref={discoverSentinelRef} className="h-4 mt-4" />
          </section>
        )}

        <button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Back to top"
          className={`fixed bottom-6 right-4 sm:bottom-8 sm:right-6 z-50 flex items-center justify-center gap-2 rounded-full font-bold transition-all duration-300
            w-12 h-12 sm:w-auto sm:h-auto sm:px-5 sm:py-3
            bg-red-500 hover:bg-red-400 text-white
            shadow-[0_0_24px_rgba(239,68,68,0.5)] hover:shadow-[0_0_36px_rgba(239,68,68,0.75)]
            hover:scale-105 active:scale-95
            ${showTopBtn ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"}`}
        >
          <ArrowUp className="size-5 sm:size-4" />
          <span className="hidden sm:inline text-sm">Back to top</span>
        </button>

      </div>
    </div>
  );
}

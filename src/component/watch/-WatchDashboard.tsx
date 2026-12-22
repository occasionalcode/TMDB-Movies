import { Skeleton } from "@/components/ui/skeleton";
import { useEffect, useState } from "react";
import { useDiscoverMovies, useMovieDetails, useMovieHLS } from "@/api/tmdb-fetch";
import { Link, useNavigate } from "@tanstack/react-router";
import VideoPlayer from "../-VideoPlayer";
import { ChevronDown, ChevronLeft, ChevronRight, HeartCrack, Star, User } from "lucide-react";
import { WatchMovieCards } from "./-WatchMovieCards";

type WatchDashboardType = { movieId: string; server?: string };

function getPageItems(current: number, total: number): (number | "...")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i);
  const items: (number | "...")[] = [0];
  if (current > 2) items.push("...");
  for (let i = Math.max(1, current - 1); i <= Math.min(total - 2, current + 1); i++) items.push(i);
  if (current < total - 3) items.push("...");
  items.push(total - 1);
  return items;
}

function StarRating({ rating }: { rating: number }) {
  const filled = Math.round((rating / 10) * 5);
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }, (_, i) => (
        <Star key={i} className={`size-4 ${i < filled ? "fill-yellow-400 text-yellow-400" : "fill-gray-700 text-gray-700"}`} />
      ))}
    </div>
  );
}

export default function WatchDashboard({ movieId, server }: WatchDashboardType) {
  const navigate = useNavigate();
  const [iframeLoading, setIframeLoading] = useState(true);
  const [HLSPlayer, setHLSPlayer] = useState(() => server === "GAB");
  const [isError, setIsError] = useState(false);
  const [isServerOpen, setIsServerOpen] = useState(false);
  const [castPage, setCastPage] = useState(0);
  const CAST_PER_PAGE = 8;

  const { data: HLSData, isLoading: HLSLoading, error: HLSError } = useMovieHLS(Number(movieId));
  const { data: moviedetail, isLoading, error } = useMovieDetails(Number(movieId));
  const { data: suggestedMovies } = useDiscoverMovies(
    moviedetail?.genres?.map((g) => g.id) || undefined
  );

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [movieId]);

  useEffect(() => {
    if (moviedetail) document.title = `NEFELIX | ${moviedetail.title}`;
    return () => { document.title = "NEFELIX"; };
  }, [moviedetail]);

  const date = new Date(`${moviedetail?.release_date}`);

  type Provider = { name: string; source: string };
  const streams: Provider[] = [
    { name: "Stellar", source: `https://vidnest.fun/movie/${movieId}` },
    { name: "Nebula",  source: `https://vidzen.fun/movie/${movieId}?autoPlay=true` },
    { name: "Orion",   source: `https://vidfast.vc/movie/${movieId}?autoPlay=true` },
    { name: "Eclipse", source: `https://vidsrc.cc/v2/embed/movie/${movieId}?autoPlay=false` },
    { name: "Apex",    source: `https://vidsrc.to/embed/movie/${movieId}` },
    { name: "Nexus",   source: `https://embed.su/embed/movie/${movieId}` },
    { name: "Zenith",  source: `https://vidsrc.vip/embed/movie/${movieId}` },
    { name: "Pulse",   source: `https://vidjoy.pro/embed/movie/${movieId}` },
    { name: "Prism",   source: `https://player.videasy.net/movie/${movieId}?color=c026d3` },
  ];
  const [media, setMedia] = useState<Provider>(
    () => streams.find((s) => s.name === server) ?? streams[0]
  );

  const selectStream = (stream: Provider) => {
    setMedia(stream);
    setHLSPlayer(false);
    setIsServerOpen(false);
    navigate({ to: "/watch/$movieId", params: { movieId }, search: { server: stream.name } });
  };

  const selectHLS = () => {
    setHLSPlayer(true);
    setIsServerOpen(false);
    navigate({ to: "/watch/$movieId", params: { movieId }, search: { server: "GAB" } });
  };

  return (
    <div className="flex pt-16 md:pt-20 pb-16 md:pb-20 flex-col lg:flex-row px-4 md:px-6 lg:px-10 gap-6 lg:gap-10">
      {/* Main column */}
      <div className="flex-1 min-w-0 flex flex-col gap-6 lg:pr-8">

        {/* Player */}
        <div className="w-full">
          {!HLSPlayer ? (
            <div>
              {iframeLoading && !isError && <Skeleton className="aspect-video w-full rounded-2xl" />}
              <iframe
                src={media.source}
                className={`aspect-video w-full rounded-2xl ${iframeLoading || isError ? "hidden" : ""}`}
                frameBorder="0" scrolling="no" allowFullScreen
                onLoad={() => setIframeLoading(false)}
                onError={() => { setIframeLoading(false); setIsError(true); }}
              />
              {isError && (
                <div className="relative aspect-video w-full rounded-2xl overflow-hidden">
                  <img src="https://media2.giphy.com/media/OjGUvpfVI8SBNSEbo7/giphy.gif?cid=6c09b952g731ida0zi79773xfm3e22o3vg13k99n6i0y9dqq&ep=v1_internal_gif_by_id&rid=giphy.gif&ct=g" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-black/30" />
              <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-transparent" />
                  <p className="absolute inset-0 flex flex-col gap-2 justify-center items-center text-white z-10">
                    <HeartCrack className="size-7" />Go on... choose another server :(
                  </p>
                </div>
              )}
            </div>
          ) : (
            <>
              {HLSLoading && !HLSError && <Skeleton className="aspect-video w-full rounded-2xl" />}
              {HLSData?.url?.[0] && (
                <VideoPlayer subtitleTracks={HLSData.tracks}
                  url={`https://lengthy-veronika-occasionalprogrammer-89882d45.koyeb.app/m3u8-proxy.m3u8?url=${encodeURIComponent(HLSData.url[0].link)}`} />
              )}
              {HLSError && (
                <div className="relative aspect-video w-full rounded-2xl overflow-hidden">
                  <img src="https://media2.giphy.com/media/OjGUvpfVI8SBNSEbo7/giphy.gif?cid=6c09b952g731ida0zi79773xfm3e22o3vg13k99n6i0y9dqq&ep=v1_internal_gif_by_id&rid=giphy.gif&ct=g" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-black/30" />
              <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-transparent" />
                  <p className="absolute inset-0 flex flex-col gap-2 justify-center items-center text-white z-10">
                    <HeartCrack className="size-7" />Go on... choose another server :(
                  </p>
                </div>
              )}
            </>
          )}
        </div>

        {/* Loading skeleton */}
        {isLoading && (
          <div className="flex gap-5">
            <Skeleton className="w-28 md:w-36 aspect-[2/3] rounded-xl flex-shrink-0" />
            <div className="flex flex-col gap-3 flex-1">
              <Skeleton className="h-4 w-48 rounded" />
              <Skeleton className="h-9 w-2/3 rounded" />
              <Skeleton className="h-4 w-full rounded" />
              <Skeleton className="h-4 w-5/6 rounded" />
            </div>
          </div>
        )}
        {error && <p className="text-red-400 text-sm">Error fetching movie details.</p>}

        {moviedetail && moviedetail.id === Number(movieId) && (
          <div className="flex flex-col gap-6">

            {/* Server selector */}
            <div className="flex items-center gap-3">
              <span className="text-gray-500 text-xs font-medium uppercase tracking-wider">Server</span>
              <div className="relative">
                <button
                  onClick={() => setIsServerOpen(!isServerOpen)}
                  className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1.5 rounded-lg text-white text-sm transition-colors"
                >
                  <span>{HLSPlayer ? "GAB (NO ADS)" : media.name}</span>
                  <ChevronDown className={`size-3.5 transition-transform duration-200 ${isServerOpen ? "rotate-180" : ""}`} />
                </button>
                {isServerOpen && (
                  <div className="absolute top-full mt-1 left-0 bg-[#111827] border border-white/10 rounded-xl overflow-hidden z-50 min-w-[160px] max-h-60 overflow-y-auto shadow-2xl">
                    {streams.map((stream) => (
                      <button key={stream.source}
                        onClick={() => selectStream(stream)}
                        className={`w-full text-left px-4 py-2.5 text-sm transition-colors text-white hover:bg-white/5 ${media.name === stream.name && !HLSPlayer ? "text-green-400 bg-white/5" : ""}`}
                      >{stream.name}</button>
                    ))}
                    <div className="border-t border-white/10">
                      <button onClick={selectHLS}
                        className={`w-full text-left px-4 py-2.5 text-sm transition-colors hover:bg-white/5 ${HLSPlayer ? "text-green-400 bg-white/5" : "text-green-500"}`}
                      >GAB (NO ADS)</button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Title + overview */}
            <div className="flex flex-col gap-2">
              <h2 className="text-white font-bold text-2xl md:text-3xl leading-tight">{moviedetail.title}</h2>
              {moviedetail.tagline && (
                <p className="text-gray-500 italic text-sm">{moviedetail.tagline}</p>
              )}
              <p className="text-gray-400 text-sm leading-relaxed">{moviedetail.overview}</p>
            </div>

            {/* Info card */}
            <div className="relative w-full rounded-2xl overflow-hidden">
              {moviedetail.backdrop_path && (
                <img src={`https://image.tmdb.org/t/p/w1280${moviedetail.backdrop_path}`} alt=""
                  className="absolute inset-0 w-full h-full object-cover" />
              )}
              <div className="absolute inset-0 bg-gradient-to-r from-[#030712] via-[#030712]/95 to-[#030712]/40" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#030712]/70 to-transparent" />
              <div className="relative z-10 flex flex-col gap-3.5 p-5 md:p-6">
                <div className="flex items-center gap-2.5">
                  <StarRating rating={moviedetail.vote_average} />
                  <span className="text-white font-bold text-sm">{moviedetail.vote_average.toFixed(1)}</span>
                  <span className="text-gray-500 text-sm">/10</span>
                </div>
                <div className="flex items-center gap-2 text-sm flex-wrap">
                  {!isNaN(date.getFullYear()) && <span className="text-white font-medium">{date.getFullYear()}</span>}
                  {moviedetail.runtime > 0 && (
                    <>
                      <span className="text-gray-600">·</span>
                      <span className="text-gray-400">{Math.floor(moviedetail.runtime / 60)}h {moviedetail.runtime % 60}m</span>
                    </>
                  )}
                  <span className="text-gray-600">·</span>
                  <span className={`px-2.5 py-0.5 text-xs font-medium rounded-full border ${
                    moviedetail.status === "Released" ? "bg-green-500/15 text-green-400 border-green-500/25" :
                    moviedetail.status === "Post Production" ? "bg-blue-500/15 text-blue-400 border-blue-500/25" :
                    "bg-gray-700/50 text-gray-400 border-gray-600/30"
                  }`}>{moviedetail.status}</span>
                </div>
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div className="flex flex-wrap gap-1.5">
                    {moviedetail.genres.map((g) => (
                      <span key={g.id} className="text-xs px-2.5 py-1 rounded-lg bg-white/8 text-gray-300 border border-white/10">{g.name}</span>
                    ))}
                  </div>
                  <Link to="/movieInfo/$movieId" params={{ movieId }}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors border border-white/20 shrink-0"
                  >
                    <ChevronLeft className="size-3.5" /> Back to Details
                  </Link>
                </div>
              </div>
            </div>

            {/* Cast — paginated grid */}
            {moviedetail.credits?.cast && moviedetail.credits.cast.length > 0 && (() => {
              const cast = moviedetail.credits!.cast;
              const totalPages = Math.ceil(cast.length / CAST_PER_PAGE);
              const visible = cast.slice(castPage * CAST_PER_PAGE, (castPage + 1) * CAST_PER_PAGE);
              return (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Cast</h3>
                    {totalPages > 1 && (
                      <div className="flex items-center gap-1">
                        <button onClick={() => setCastPage(p => p - 1)} disabled={castPage === 0}
                          className="p-1 rounded-md text-gray-400 disabled:opacity-30 hover:text-white hover:bg-white/10 transition-colors">
                          <ChevronLeft className="size-3.5" />
                        </button>
                        {getPageItems(castPage, totalPages).map((item, i) =>
                          item === "..." ? (
                            <span key={`ellipsis-${i}`} className="w-6 text-center text-gray-600 text-xs">…</span>
                          ) : (
                            <button key={item} onClick={() => setCastPage(item as number)}
                              className={`w-6 h-6 rounded-md text-xs font-medium transition-colors ${item === castPage ? "bg-white text-black" : "text-gray-400 hover:text-white hover:bg-white/10"}`}>
                              {(item as number) + 1}
                            </button>
                          )
                        )}
                        <button onClick={() => setCastPage(p => p + 1)} disabled={castPage === totalPages - 1}
                          className="p-1 rounded-md text-gray-400 disabled:opacity-30 hover:text-white hover:bg-white/10 transition-colors">
                          <ChevronRight className="size-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
                    {visible.map((member) => (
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
                </div>
              );
            })()}

          </div>
        )}
      </div>

      {/* Recommendations sidebar */}
      <div className="w-full lg:w-72 lg:shrink-0">
        {suggestedMovies && suggestedMovies.results.length > 0 && (
          <div className="flex flex-col gap-3">
            <h3 className="text-base font-semibold text-white">Recommendations</h3>
            <div className="flex flex-col gap-1">
              {suggestedMovies.results
                .filter((m) => m.id !== Number(movieId))
                .map((movie) => <WatchMovieCards key={movie.id} movie={movie} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

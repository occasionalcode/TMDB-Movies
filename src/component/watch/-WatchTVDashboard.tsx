import { Skeleton } from "@/components/ui/skeleton";
import { useEffect, useState } from "react";
import { useDiscoverTV, useTVDetails, useTVSeason } from "@/api/tmdb-fetch";
import { ChevronDown, ChevronLeft, ChevronRight, HeartCrack, LayoutGrid, Play, Star, User } from "lucide-react";
import { Link, useNavigate } from "@tanstack/react-router";
import { WatchTVCards } from "./-WatchTVCards";

type WatchTVDashboardType = { tvId: string; season: number; episode: number; server?: string };

const PROVIDERS = ["Stellar", "Nebula", "Orion", "Eclipse", "Apex", "Nexus", "Zenith", "Pulse", "Prism"] as const;
type ProviderName = (typeof PROVIDERS)[number];

function getSource(name: ProviderName, tvId: string, season: number, episode: number): string {
  const map: Record<ProviderName, string> = {
    Stellar: `https://vidnest.fun/tv/${tvId}/${season}/${episode}`,
    Nebula:  `https://vidzen.fun/tv/${tvId}/${season}/${episode}?autoPlay=true`,
    Orion:   `https://vidfast.vc/tv/${tvId}/${season}/${episode}?autoPlay=true`,
    Eclipse: `https://vidsrc.cc/v2/embed/tv/${tvId}/${season}/${episode}?autoPlay=false`,
    Apex:    `https://vidsrc.to/embed/tv/${tvId}/${season}/${episode}`,
    Nexus:   `https://embed.su/embed/tv/${tvId}/${season}/${episode}`,
    Zenith:  `https://vidsrc.vip/embed/tv/${tvId}/${season}/${episode}`,
    Pulse:   `https://vidjoy.pro/embed/tv/${tvId}/${season}/${episode}`,
    Prism:   `https://player.videasy.net/tv/${tvId}/${season}/${episode}?color=c026d3`,
  };
  return map[name];
}

function getPageItems(current: number, total: number): (number | "...")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i);
  const items: (number | "...")[] = [0];
  if (current > 2) items.push("...");
  for (let i = Math.max(1, current - 1); i <= Math.min(total - 2, current + 1); i++) items.push(i);
  if (current < total - 3) items.push("...");
  items.push(total - 1);
  return items;
}

function EpisodeProgressBar({ pct }: { pct: number }) {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const id = requestAnimationFrame(() => setWidth(pct));
    return () => cancelAnimationFrame(id);
  }, [pct]);
  return (
    <>
      <style>{`
        @keyframes ep-glow {
          0%, 100% { background-color: #4ade80; box-shadow: 0 0 6px 2px rgba(74,222,128,0.4); }
          50%       { background-color: #bbf7d0; box-shadow: 0 0 14px 5px rgba(74,222,128,0.75); }
        }
      `}</style>
      <div className="relative h-1.5 w-full rounded-full bg-white/10 overflow-visible">
        <div
          className="h-full rounded-full bg-gradient-to-r from-green-700 to-green-400 relative transition-[width] duration-1000 ease-out"
          style={{ width: `${Math.max(width, 0)}%` }}
        >
          {width > 0 && (
            <span
              className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-3 h-3 rounded-full border-2 border-[#030712]"
              style={{ animation: 'ep-glow 2s ease-in-out infinite' }}
            />
          )}
        </div>
      </div>
    </>
  );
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

export default function WatchTVDashboard({ tvId, season, episode, server }: WatchTVDashboardType) {
  const [iframeLoading, setIframeLoading] = useState(true);
  const [isError, setIsError] = useState(false);
  const [providerName, setProviderName] = useState<ProviderName>(
    () => (PROVIDERS as readonly string[]).includes(server ?? "") ? server as ProviderName : "Stellar"
  );
  const [isSeasonOpen, setIsSeasonOpen] = useState(false);
  const [isServerOpen, setIsServerOpen] = useState(false);
  const [castPage, setCastPage] = useState(0);
  const [epCompact, setEpCompact] = useState(false);
  const EP_RANGE_LIST = 10;
  const EP_RANGE_COMPACT = 20;
  const [epRange, setEpRange] = useState(0);
  const CAST_PER_PAGE = 8;
  const navigate = useNavigate();

  const { data: showDetail, isLoading, error } = useTVDetails(Number(tvId));
  const { data: seasonData } = useTVSeason(Number(tvId), season);
  const { data: suggestedShows } = useDiscoverTV(showDetail?.genres?.map((g) => g.id) ?? undefined);

  useEffect(() => {
    if (showDetail) document.title = `NEFELIX | ${showDetail.name}`;
    return () => { document.title = "NEFELIX"; };
  }, [showDetail]);

  const date = showDetail ? new Date(showDetail.first_air_date) : null;
  const mainSeasons = showDetail?.seasons.filter((s) => s.season_number > 0) ?? [];
  const currentSeasonInfo = mainSeasons.find((s) => s.season_number === season);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [tvId, season, episode]);

  useEffect(() => {
    setIframeLoading(true);
    setIsError(false);
  }, [tvId, season, episode, providerName]);

  useEffect(() => {
    const range = epCompact ? EP_RANGE_COMPACT : EP_RANGE_LIST;
    if (seasonData) {
      const idx = seasonData.episodes.findIndex(e => e.episode_number === episode);
      setEpRange(Math.floor(Math.max(idx, 0) / range));
    } else {
      setEpRange(0);
    }
  }, [episode, season, epCompact, seasonData]);

  const navigateToEpisode = (s: number, e: number) =>
    navigate({ to: "/watchTV/$tvId", params: { tvId }, search: { season: s, episode: e, server: providerName } });

  const selectServer = (name: ProviderName) => {
    setProviderName(name);
    setIsServerOpen(false);
    navigate({ to: "/watchTV/$tvId", params: { tvId }, search: (prev) => ({ ...prev, server: name }) });
  };

  const iframeSrc = getSource(providerName, tvId, season, episode);

  return (
    <div className="flex pt-16 md:pt-20 pb-16 md:pb-20 flex-col lg:flex-row px-4 md:px-6 lg:px-10 gap-6 lg:gap-10">
      {/* Main column */}
      <div className="flex-1 min-w-0 flex flex-col gap-6 lg:pr-8">

        {/* Player */}
        <div className="w-full">
          {iframeLoading && !isError && <Skeleton className="aspect-video w-full rounded-2xl" />}
          {isError && (
            <div className="relative aspect-video w-full rounded-2xl overflow-hidden">
              <img src="https://media2.giphy.com/media/OjGUvpfVI8SBNSEbo7/giphy.gif?cid=6c09b952g731ida0zi79773xfm3e22o3vg13k99n6i0y9dqq&ep=v1_internal_gif_by_id&rid=giphy.gif&ct=g" className="w-full h-full object-cover" alt="error" />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-black/30" />
              <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-transparent" />
              <p className="absolute inset-0 flex flex-col gap-2 justify-center items-center text-white z-10">
                <HeartCrack className="size-7" />Go on... choose another server :(
              </p>
            </div>
          )}
          <iframe src={iframeSrc}
            className={`aspect-video w-full rounded-2xl ${iframeLoading || isError ? "hidden" : ""}`}
            frameBorder="0" scrolling="no" allowFullScreen
            onLoad={() => setIframeLoading(false)}
            onError={() => { setIframeLoading(false); setIsError(true); }}
          />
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
        {error && <p className="text-red-400 text-sm">Error fetching show details.</p>}

        {showDetail && (
          <div className="flex flex-col gap-6">

            {/* Controls: server + season */}
            <div className="flex items-center gap-4 flex-wrap">
              <div className="flex items-center gap-3">
                <span className="text-gray-500 text-xs font-medium uppercase tracking-wider">Server</span>
                <div className="relative">
                  <button onClick={() => setIsServerOpen(!isServerOpen)}
                    className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1.5 rounded-lg text-white text-sm transition-colors"
                  >
                    <span>{providerName}</span>
                    <ChevronDown className={`size-3.5 transition-transform duration-200 ${isServerOpen ? "rotate-180" : ""}`} />
                  </button>
                  {isServerOpen && (
                    <div className="absolute top-full mt-1 left-0 bg-[#111827] border border-white/10 rounded-xl overflow-hidden z-50 min-w-[160px] max-h-60 overflow-y-auto shadow-2xl">
                      {PROVIDERS.map((name) => (
                        <button key={name} onClick={() => selectServer(name)}
                          className={`w-full text-left px-4 py-2.5 text-sm transition-colors text-white hover:bg-white/5 ${providerName === name ? "text-green-400 bg-white/5" : ""}`}
                        >{name}</button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-gray-500 text-xs font-medium uppercase tracking-wider">Season</span>
                <div className="relative">
                  <button onClick={() => setIsSeasonOpen(!isSeasonOpen)}
                    className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1.5 rounded-lg text-white text-sm transition-colors"
                  >
                    <span>{currentSeasonInfo?.name || `Season ${season}`}</span>
                    <ChevronDown className={`size-3.5 transition-transform duration-200 ${isSeasonOpen ? "rotate-180" : ""}`} />
                  </button>
                  {isSeasonOpen && (
                    <div className="absolute top-full mt-1 left-0 bg-[#111827] border border-white/10 rounded-xl overflow-hidden z-50 min-w-[200px] max-h-60 overflow-y-auto shadow-2xl">
                      {mainSeasons.map((s) => (
                        <button key={s.season_number} onClick={() => { navigateToEpisode(s.season_number, 1); setIsSeasonOpen(false); }}
                          className={`w-full text-left px-4 py-2.5 text-sm flex justify-between transition-colors hover:bg-white/5 ${season === s.season_number ? "text-green-400 bg-white/5" : "text-white"}`}
                        >
                          <span>{s.name}</span>
                          <span className="text-gray-500">{s.episode_count} eps</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Info card */}
            <div className="relative w-full rounded-2xl overflow-hidden">
              {showDetail.backdrop_path && (
                <img src={`https://image.tmdb.org/t/p/w1280${showDetail.backdrop_path}`} alt=""
                  className="absolute inset-0 w-full h-full object-cover" />
              )}
              <div className="absolute inset-0 bg-gradient-to-r from-[#030712] via-[#030712]/95 to-[#030712]/40" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#030712]/70 to-transparent" />
              <div className="relative z-10 flex flex-col">

                {/* Prev / Next episode navigation */}
                {seasonData && (() => {
                  const totalEps = seasonData.episodes.length;
                  const currentSeasonIdx = mainSeasons.findIndex(s => s.season_number === season);
                  const currentEpIdx = seasonData.episodes.findIndex(e => e.episode_number === episode);
                  const prevEp = currentEpIdx > 0
                    ? seasonData.episodes[currentEpIdx - 1]
                    : currentSeasonIdx > 0
                      ? { season_number: mainSeasons[currentSeasonIdx - 1].season_number, episode_number: mainSeasons[currentSeasonIdx - 1].episode_count, name: null as string | null, still_path: null as string | null }
                      : null;

                  const nextEp = currentEpIdx >= 0 && currentEpIdx < totalEps - 1
                    ? seasonData.episodes[currentEpIdx + 1]
                    : currentSeasonIdx < mainSeasons.length - 1
                      ? { season_number: mainSeasons[currentSeasonIdx + 1].season_number, episode_number: 1, name: null as string | null, still_path: null as string | null }
                      : null;

                  if (!prevEp && !nextEp) return null;
                  const isBoth = !!(prevEp && nextEp);

                  return (
                    <div className="flex border-b border-white/[0.07]">
                      {prevEp && (
                        <button onClick={() => navigateToEpisode(prevEp.season_number, prevEp.episode_number)}
                          className={`group flex items-center gap-2.5 sm:gap-3 px-3 sm:px-4 py-3 sm:py-3.5 hover:bg-white/[0.04] transition-colors text-left min-w-0 ${isBoth ? "flex-1 border-r border-white/[0.07]" : "w-full"}`}>
                          {prevEp.still_path && (
                            <div className="hidden sm:block w-[72px] aspect-video rounded overflow-hidden flex-shrink-0 ring-1 ring-white/10">
                              <img src={`https://image.tmdb.org/t/p/w185${prevEp.still_path}`}
                                alt="" className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
                            </div>
                          )}
                          <div className="flex flex-col gap-0.5 min-w-0">
                            <span className="text-[10px] text-green-400 font-bold uppercase tracking-widest flex items-center gap-0.5 group-hover:text-green-300 transition-colors">
                              <ChevronLeft className="size-3 flex-shrink-0" /> Prev
                            </span>
                            <span className="text-[11px] text-gray-500">S{prevEp.season_number} E{prevEp.episode_number}</span>
                            {prevEp.name && <span className="text-[13px] text-gray-200 font-medium line-clamp-1 group-hover:text-white transition-colors">{prevEp.name}</span>}
                          </div>
                        </button>
                      )}
                      {nextEp && (
                        <button onClick={() => navigateToEpisode(nextEp.season_number, nextEp.episode_number)}
                          className={`group flex items-center gap-2.5 sm:gap-3 px-3 sm:px-4 py-3 sm:py-3.5 hover:bg-white/[0.04] transition-colors justify-end min-w-0 ${isBoth ? "flex-1" : "w-full"}`}>
                          <div className="flex flex-col gap-0.5 min-w-0 items-end">
                            <span className="text-[10px] text-green-400 font-bold uppercase tracking-widest flex items-center gap-0.5 group-hover:text-green-300 transition-colors">
                              Next <ChevronRight className="size-3 flex-shrink-0" />
                            </span>
                            <span className="text-[11px] text-gray-500">S{nextEp.season_number} E{nextEp.episode_number}</span>
                            {nextEp.name && <span className="text-[13px] text-gray-200 font-medium line-clamp-1 group-hover:text-white transition-colors">{nextEp.name}</span>}
                          </div>
                          {nextEp.still_path && (
                            <div className="hidden sm:block w-[72px] aspect-video rounded overflow-hidden flex-shrink-0 ring-1 ring-white/10">
                              <img src={`https://image.tmdb.org/t/p/w185${nextEp.still_path}`}
                                alt="" className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
                            </div>
                          )}
                        </button>
                      )}
                    </div>
                  );
                })()}

                <div className="flex flex-col gap-3.5 p-5 md:p-6">
                {/* Title + episode + overview */}
                {(() => {
                  const currentEp = seasonData?.episodes.find(e => e.episode_number === episode);
                  return (
                    <div className="flex flex-col gap-1">
                      <h2 className="text-white font-bold text-2xl md:text-3xl leading-tight">{showDetail.name}</h2>
                      {currentEp && (
                        <p className="text-green-400 text-sm font-medium">
                          S{season} E{episode}{currentEp.name ? ` — ${currentEp.name}` : ""}
                        </p>
                      )}
                      <p className="text-gray-400 text-sm leading-relaxed mt-1 line-clamp-2">
                        {currentEp?.overview || showDetail.overview}
                      </p>
                    </div>
                  );
                })()}
                {/* Season progress bar */}
                {seasonData && (() => {
                  const totalEps = seasonData.episodes.length;
                  const currentEpIdx = seasonData.episodes.findIndex(e => e.episode_number === episode);
                  const pct = currentEpIdx >= 0 ? Math.round(((currentEpIdx + 1) / totalEps) * 100) : 0;
                  const milestone =
                    pct <= 10 ? "Just getting started — the calm before the storm." :
                    pct <= 20 ? "The plot thickens... you're in now." :
                    pct <= 30 ? "Starting to hook you. No turning back." :
                    pct <= 40 ? "Picking up steam. Things are heating up." :
                    pct <= 50 ? "Halfway through the madness." :
                    pct <= 60 ? "Past the point of no return." :
                    pct <= 70 ? "Things are getting intense. Hold on." :
                    pct <= 80 ? "The end is in sight. Don't stop now." :
                    pct <= 90 ? "So close to the finale. Almost there." :
                    pct < 100 ? "One last push — the finale awaits!" :
                    "Season conquered. What a ride.";
                  return (
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-gray-500 uppercase tracking-widest font-medium">Season Progress</span>
                        <span className="text-[11px] font-bold text-green-400">{pct}%</span>
                      </div>
                      <EpisodeProgressBar pct={pct} />
                      <p className="text-[11px] text-gray-500 italic leading-snug">{milestone}</p>
                    </div>
                  );
                })()}
                {/* Rating */}
                <div className="flex items-center gap-2.5">
                  <StarRating rating={showDetail.vote_average} />
                  <span className="text-white font-bold text-sm">{showDetail.vote_average.toFixed(1)}</span>
                  <span className="text-gray-500 text-sm">/10</span>
                </div>
                {/* Meta */}
                <div className="flex items-center gap-2 text-sm flex-wrap">
                  {date && !isNaN(date.getFullYear()) && <span className="text-white font-medium">{date.getFullYear()}</span>}
                  <span className="text-gray-600">·</span>
                  <span className="text-gray-400">{showDetail.number_of_seasons} Season{showDetail.number_of_seasons !== 1 ? "s" : ""}</span>
                  <span className="text-gray-600">·</span>
                  <span className={`px-2.5 py-0.5 text-xs font-medium rounded-full border ${
                    showDetail.status === "Returning Series" ? "bg-green-500/15 text-green-400 border-green-500/25" :
                    showDetail.status === "Ended" ? "bg-gray-700/50 text-gray-400 border-gray-600/30" :
                    "bg-blue-500/15 text-blue-400 border-blue-500/25"
                  }`}>{showDetail.status}</span>
                </div>
                {/* Genres + back button */}
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div className="flex flex-wrap gap-1.5">
                    {showDetail.genres.map((g) => (
                      <span key={g.id} className="text-xs px-2.5 py-1 rounded-lg bg-white/8 text-gray-300 border border-white/10">{g.name}</span>
                    ))}
                  </div>
                  <Link to="/tvInfo/$tvId" params={{ tvId }}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors border border-white/20 shrink-0"
                  >
                    <ChevronLeft className="size-3.5" /> Back to Details
                  </Link>
                </div>
                </div>
              </div>
            </div>

            {/* Episode section */}
            {seasonData && (() => {
              const totalEps = seasonData.episodes.length;
              const epRange_ = epCompact ? EP_RANGE_COMPACT : EP_RANGE_LIST;
              const totalRanges = Math.ceil(totalEps / epRange_);
              const safeRange = Math.min(epRange, totalRanges - 1);
              const rangeStart = safeRange * epRange_;
              const rangeEnd = Math.min(rangeStart + epRange_, totalEps);
              const visibleEps = seasonData.episodes.slice(rangeStart, rangeEnd);
              const currentEpIdx = seasonData.episodes.findIndex(e => e.episode_number === episode);
              return (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500 text-xs font-medium uppercase tracking-wider">Episodes</span>
                    <button
                      onClick={() => setEpCompact(v => !v)}
                      className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors px-2 py-1 rounded-md hover:bg-white/5"
                    >
                      <LayoutGrid className="size-3.5" />
                      {epCompact ? "Cards" : "Compact"}
                    </button>
                  </div>

                  {totalRanges > 1 && (
                    <div className="flex flex-wrap gap-1.5">
                      {Array.from({ length: totalRanges }, (_, i) => {
                        const sliceStart = i * epRange_;
                        const sliceEnd = Math.min((i + 1) * epRange_, totalEps) - 1;
                        const lo = seasonData.episodes[sliceStart]?.episode_number ?? sliceStart + 1;
                        const hi = seasonData.episodes[sliceEnd]?.episode_number ?? sliceEnd + 1;
                        const hasActive = currentEpIdx >= sliceStart && currentEpIdx <= sliceEnd;
                        return (
                          <button key={i} onClick={() => setEpRange(i)}
                            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${i === safeRange ? "bg-white text-black" : hasActive ? "bg-green-600/30 text-green-400 border border-green-500/40" : "bg-white/5 border border-white/10 text-gray-400 hover:text-white hover:bg-white/10"}`}
                          >{lo}–{hi}</button>
                        );
                      })}
                    </div>
                  )}

                  {epCompact ? (
                    <div className="flex flex-wrap gap-2">
                      {visibleEps.map((ep) => (
                        <button key={ep.episode_number} onClick={() => navigateToEpisode(season, ep.episode_number)} title={ep.name}
                          className={`w-10 h-10 rounded-lg text-sm font-medium transition-colors ${episode === ep.episode_number ? "bg-green-600 text-white" : "bg-white/5 border border-white/10 text-gray-300 hover:bg-white/10"}`}
                        >{ep.episode_number}</button>
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-col gap-1">
                      {visibleEps.map((ep) => {
                        const isActive = ep.episode_number === episode;
                        return (
                          <button key={ep.episode_number} onClick={() => navigateToEpisode(season, ep.episode_number)}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors ${isActive ? "bg-green-600/20 border border-green-500/40" : "hover:bg-white/5 border border-transparent"}`}
                          >
                            <div className="relative flex-shrink-0 w-16 sm:w-20 aspect-video rounded overflow-hidden bg-white/5">
                              {ep.still_path ? (
                                <img src={`https://image.tmdb.org/t/p/w185${ep.still_path}`} alt="" className="w-full h-full object-cover" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <Play className="size-3 text-gray-600" />
                                </div>
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className={`text-xs font-semibold ${isActive ? "text-green-400" : "text-gray-500"}`}>EP {ep.episode_number}</p>
                              <p className={`text-sm leading-snug line-clamp-2 ${isActive ? "text-white" : "text-gray-300"}`}>{ep.name || `Episode ${ep.episode_number}`}</p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })()}

            {/* Cast — paginated grid */}
            {showDetail.credits?.cast && showDetail.credits.cast.length > 0 && (() => {
              const cast = showDetail.credits!.cast;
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
        {suggestedShows && suggestedShows.results.length > 0 && (
          <div className="flex flex-col gap-3">
            <h3 className="text-base font-semibold text-white">Recommendations</h3>
            <div className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:gap-1 lg:overflow-visible lg:pb-0 -mx-4 px-4 md:-mx-6 md:px-6 lg:mx-0 lg:px-0">
              {suggestedShows.results
                .filter((s) => s.id !== Number(tvId))
                .map((show) => (
                  <div key={show.id} className="flex-shrink-0 w-52 lg:w-auto">
                    <WatchTVCards show={show} />
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

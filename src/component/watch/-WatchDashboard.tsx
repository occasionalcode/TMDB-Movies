import { Skeleton } from "@/components/ui/skeleton";
import { useState } from "react";
import {
  useDiscoverMovies,
  useMovieDetails,
  useMovieHLS,
} from "@/api/tmdb-fetch";

import VideoPlayer from "../-VideoPlayer";
import { ChevronDown, HeartCrack } from "lucide-react";
import { WatchMovieCards } from "./-WatchMovieCards";

type WatchDashboardType = {
  movieId: string;
};

export default function WatchDashboard({ movieId }: WatchDashboardType) {
  const [iframeLoading, setIframeLoading] = useState(true);
  const [HLSPlayer, setHLSPlayer] = useState(false);
  const {
    data: HLSData,
    isLoading: HLSLoading,
    error: HLSError,
  } = useMovieHLS(Number(movieId));
  const [isError, setIsError] = useState(false);

  const {
    data: moviedetail,
    isLoading,
    error,
  } = useMovieDetails(Number(movieId));
  const {
    data: suggestedMovies,
    isLoading: suggestedLoading,
    error: suggestedError,
  } = useDiscoverMovies(
    moviedetail?.genres?.map((genre) => genre.id) || undefined
  );
  const date = new Date(`${moviedetail?.release_date}`);

  type Provider = {
    name: string;
    source: string;
  };

  const streams: Provider[] = [
    {
      name: "VidNest",
      source: `https://vidnest.fun/movie/${movieId}`,
    },
    {
      name: "VidZen",
      source: `https://vidzen.fun/movie/${movieId}?autoPlay=true`,
    },
    {
      name: "VidsrcCC",
      source: `https://vidsrc.cc/v2/embed/movie/${movieId}?autoPlay=false`,
    },
    {
      name: "VidsrcTO",
      source: `https://vidsrc.to/embed/movie/${movieId}`,
    },
    {
      name: "Embed (HD)",
      source: `https://embed.su/embed/movie/${movieId}`,
    },
    {
      name: "VidsrcVIP",
      source: `https://vidsrc.vip/embed/movie/${movieId}`,
    },
    {
      name: "Vidjoy",
      source: `https://vidjoy.pro/embed/movie/${movieId}`,
    },
    {
      name: "Videasy",
      source: `https://player.videasy.net/movie/${movieId}?color=c026d3`,
    },
  ];

  const [media, setMedia] = useState<Provider>(streams[0]);
  const [isServerOpen, setIsServerOpen] = useState(false);

  return (
    <div className="flex pt-20 pb-20 flex-col lg:flex-row px-5 lg:px-10 gap-10 lg:gap-0 ">
    <div className="flex-1 min-w-0 flex flex-col gap-10 justify-center items-start lg:pr-8">
        <div className="w-full flex justify-start items-center">
          <div className="w-full">
            <div>
              {!HLSPlayer ? (
                <div>
                  {iframeLoading && !isError && (
                    <Skeleton className="aspect-video w-full rounded-2xl" />
                  )}
                  {isError && <p>Error</p>}
                  <iframe
                    src={media.source}
                    className={`aspect-video w-full  rounded-2xl ${iframeLoading || isError ? "hidden" : ""}`}
                    frameBorder="0"
                    scrolling="no"
                    allowFullScreen
                    onLoad={() => setIframeLoading(false)}
                    onError={() => {
                      setIframeLoading(false);
                      setIsError(true);
                    }}
                  ></iframe>
                </div>
              ) : (
                <>
                  {HLSLoading && !HLSError && (
                    <Skeleton className=" aspect-video w-full rounded-2xl" />
                  )}
                  {HLSData && HLSData.url && HLSData.url[0] && (
                    <VideoPlayer
                      subtitleTracks={HLSData.tracks}
                      url={`https://lengthy-veronika-occasionalprogrammer-89882d45.koyeb.app/m3u8-proxy.m3u8?url=${encodeURIComponent(HLSData?.url[0].link)}`}
                    />
                  )}
                  {HLSError && (
                    <div className="relative">
                      <img
                        src="https://media2.giphy.com/media/OjGUvpfVI8SBNSEbo7/giphy.gif?cid=6c09b952g731ida0zi79773xfm3e22o3vg13k99n6i0y9dqq&ep=v1_internal_gif_by_id&rid=giphy.gif&ct=g"
                        className="aspect-video w-full text-white flex items-center justify-center  rounded-2xl"
                      />
                      <div className="w-full h-full absolute z-10 bg-black  top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-75"></div>
                      <p className="absolute flex flex-col gap-2 justify-center items-center top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 text-white">
                        <HeartCrack className="size-7" />
                        Go on... choose another server :&#40;
                      </p>
                    </div>
                  )}
                </>
              )}
            </div>
            {isLoading && <p>loading...</p>}
            {error && <p>Error fetching data</p>}{" "}
            {moviedetail && (
              <div className="pt-5">
                <div className="flex flex-wrap gap-2 pb-5">
                  <div className="relative w-fit">
                    <button
                      onClick={() => setIsServerOpen(!isServerOpen)}
                      className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 border border-gray-600 px-4 py-2 rounded-lg text-white transition-colors"
                    >
                      <span>{HLSPlayer ? "GAB (NO ADS)" : media.name}</span>
                      <ChevronDown
                        className={`size-4 transition-transform duration-200 ${isServerOpen ? "rotate-180" : ""}`}
                      />
                    </button>
                    {isServerOpen && (
                      <div className="absolute top-full mt-1 left-0 bg-gray-800 border border-gray-600 rounded-lg overflow-hidden z-50 min-w-[180px] max-h-60 overflow-y-auto shadow-2xl">
                        {streams.map((stream) => (
                          <button
                            key={stream.source}
                            onClick={() => { setMedia(stream); setHLSPlayer(false); setIsServerOpen(false); }}
                            className={`w-full text-left px-4 py-3 hover:bg-gray-700 transition-colors text-white ${media.name === stream.name && !HLSPlayer ? "bg-gray-700" : ""}`}
                          >
                            {stream.name}
                          </button>
                        ))}
                        <button
                          onClick={() => { setHLSPlayer(true); setIsServerOpen(false); }}
                          className={`w-full text-left px-4 py-3 hover:bg-gray-700 transition-colors text-white ${HLSPlayer ? "bg-gray-700" : ""}`}
                        >
                          GAB (NO ADS)
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                {moviedetail.id === Number(movieId) && (
                  <div className="text-white flex flex-col gap-2">
                    <h2 className="font-bold text-4xl">{`${moviedetail.title}`}</h2>
                    <p>{`${moviedetail.overview}`}</p>
                    <p> {`${moviedetail.status} - ${date.getFullYear()}`}</p>
                    <div className="flex gap-1 flex-wrap ">
                      <p>Genre: </p>
                      {moviedetail.genres.map((genres) => (
                        <div className="bg-gray-700 px-3 rounded-4xl">
                          <p className="">{genres.name}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
            )
          </div>
        </div>
      </div>
      {/* Sidebar recommendations */}
      <div className="w-full lg:w-80 lg:shrink-0">
        {suggestedLoading && <p>loading</p>}
        {suggestedError && <p>error</p>}
        {suggestedMovies && (
          <div className="flex flex-col gap-2">
            <h3 className="text-2xl font-bold text-white">Recommendations</h3>
            <div className="grid grid-cols-1 gap-3 h-[40rem] overflow-y-scroll no-scrollbar">
              {suggestedMovies.results.map((movies) => (
                <div key={movies.id}>
                  {Number(movieId) !== movies.id && (
                    <WatchMovieCards movie={movies} />
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

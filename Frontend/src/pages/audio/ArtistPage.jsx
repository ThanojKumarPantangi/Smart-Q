import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { getImageBySize } from "@/utils/getImageBySize";
import { formatTime } from "@/utils/formatTime";
import { useParams, useNavigate} from "react-router-dom";
import { getArtistDetailsApi } from "@/api/artist.api.js";
import { Play, Mic2, Disc, Music, BadgeCheck, MoreHorizontal } from "lucide-react";
import {extractToken} from "@/utils/tokenExtract.js"

// --- Utility Functions ---
const formatFollowers = (count) => {
  if (!count) return "0";
  const num = parseInt(count, 10);
  if (num >= 1000000) return (num / 1000000).toFixed(1) + "M";
  if (num >= 1000) return (num / 1000).toFixed(1) + "K";
  return num.toString();
};

const getHighResImage = (url) => {
  if (!url) return "";
  return getImageBySize(url, "500x500");
};

const handlePlay = (id,url,navigate) => {
  const token = extractToken(url);
  navigate(`/patient/music/song/${id}/${token}`);
}

const fallbackImage='https://ui-avatars.com/api/?name=Artist&size=500&background=111827&color=fff';

// --- Main Page Component ---
export default function ArtistPage() {
  const { token } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate=useNavigate();

    useEffect(() => {
        async function fetchArtistData() {
            if (!token) return;

            try {
            const response = await getArtistDetailsApi(token);
            setData(response.data.data);
            } catch (error) {
            console.error("Error fetching artist data:", error);
            } finally {
            setLoading(false);
            }
        }

        fetchArtistData();
    }, [token]); 

  // 1.Loading state'
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-zinc-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center text-zinc-500">
        Artist data not found.
      </div>
    );
  }

  const artistData = data;

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
  };

  return (
    <div className="min-h-screen bg-gray-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50 transition-colors duration-300 font-sans pb-20">
      <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-indigo-500/20 via-zinc-900/5 to-transparent dark:from-indigo-900/30 dark:via-zinc-950/50 pointer-events-none" />

      <motion.div
        className="relative z-10 max-w-7xl mx-auto p-6 space-y-12"
        variants={containerVariants}
        initial="hidden"
        animate="show"
      >
        {/* Safely pass the artist object */}
        {artistData.artist && (
          <motion.div variants={itemVariants}>
            <ArtistHeader artist={artistData.artist} />
          </motion.div>
        )}

        {artistData.topSongs?.length > 0 && (
          <motion.div variants={itemVariants}>
            <SongList title="Top Songs" songs={artistData.topSongs} navigate={navigate}/>
          </motion.div>
        )}

        {artistData.latestRelease?.length > 0 && (
          <motion.div variants={itemVariants}>
            <MediaSection title="Latest Releases" items={artistData.latestRelease} type="album" />
          </motion.div>
        )}

        {artistData.topAlbums?.length > 0 && (
          <motion.div variants={itemVariants}>
            <MediaSection title="Top Albums" items={artistData.topAlbums} type="album" />
          </motion.div>
        )}

        {artistData.singles?.length > 0 && (
          <motion.div variants={itemVariants}>
            <MediaSection title="Singles" items={artistData.singles} type="album" />
          </motion.div>
        )}

        {artistData.playlists?.dedicated?.length > 0 && (
          <motion.div variants={itemVariants}>
            <MediaSection title="Artist Playlists" items={artistData.playlists.dedicated} type="playlist" />
          </motion.div>
        )}

        {artistData.playlists?.featured?.length > 0 && (
          <motion.div variants={itemVariants}>
            <MediaSection title="Featured In" items={artistData.playlists.featured} type="playlist" />
          </motion.div>
        )}

        {artistData.similarArtists?.length > 0 && (
          <motion.div variants={itemVariants}>
            <SimilarArtists artists={artistData.similarArtists} />
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}

// --- Sub-Components ---

function ArtistHeader({ artist }) {
  if (!artist) return null;

  return (
    <div className="flex flex-col md:flex-row items-center md:items-center gap-6 pt-10">
      
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 20 }}
        className="relative group cursor-pointer"
      >
        <div className="absolute inset-0 bg-indigo-500 rounded-full blur-2xl opacity-20 group-hover:opacity-40 transition-opacity duration-500"></div>

        <img
          src={getHighResImage(artist.image)}
          alt={artist.name || "Artist"}
          className="w-48 h-48 md:w-56 md:h-56 rounded-full object-cover shadow-2xl ring-4 ring-white dark:ring-zinc-800 z-10 relative"
        />

        <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20">
          <Play className="text-white w-12 h-12 fill-white" />
        </div>
      </motion.div>

      <div className="text-center md:text-left flex-1">
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-2 drop-shadow-sm">
          {artist.name}
        </h1>

        <p className="text-lg text-zinc-600 dark:text-zinc-300 font-medium">
          {formatFollowers(artist.followers)} monthly listeners
        </p>
      </div>

    </div>
  );
}

function SongList({ title, songs = [],navigate}) {
  if (!songs || !songs.length) return null;
  
  return (
    <div className="bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800/50 rounded-2xl p-6 backdrop-blur-xl shadow-sm">
      <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
        <Music className="w-6 h-6 text-indigo-500" />
        {title}
      </h2>

      <div className="flex flex-col gap-1">
        {songs.map((song, index) => (
          <motion.a
              onClick={e=>{
                e.preventDefault();
                handlePlay(song.id,song.url,navigate)
              }}
            rel="noopener noreferrer"
            key={song.id || index}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            className="group flex items-center gap-4 hover:bg-zinc-100 dark:hover:bg-zinc-800/80 p-3 rounded-xl transition-colors cursor-pointer"
          >
            <div className="w-6 text-center text-zinc-400 font-medium text-sm">
              <span className="group-hover:hidden">{index + 1}</span>
              <Play 
                  
                className="w-4 h-4 fill-zinc-900 dark:fill-white hidden group-hover:block mx-auto" />
            </div>

            <img
              src={getHighResImage(song.image)}
              alt={song.title}
              className="w-12 h-12 rounded-md object-cover shadow-sm"
            />

            <div className="flex-1 min-w-0">
              <p className="font-semibold text-base truncate group-hover:text-indigo-500 dark:group-hover:text-indigo-400 transition-colors">
                {song.title}
              </p>
              <div className="flex items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400 truncate">
                <span className="truncate">{song.subtitle}</span>
                {song.album && typeof song.album === 'string' && (
                  <>
                    <span className="w-1 h-1 rounded-full bg-zinc-400"></span>
                    <span className="truncate">{song.album}</span>
                  </>
                )}
              </div>
            </div>

            <div className="flex items-center gap-6 pr-4">
              {song.hasLyrics && (
                <div title="Lyrics Available" className="text-zinc-400">
                  <Mic2 className="w-4 h-4" />
                </div>
              )}
              {song.duration && (
                <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400 tabular-nums">
                  {formatTime(song.duration)}
                </p>
              )}
              <button className="opacity-0 group-hover:opacity-100 transition-opacity text-zinc-400 hover:text-zinc-900 dark:hover:text-white">
                <MoreHorizontal className="w-5 h-5" />
              </button>
            </div>
          </motion.a>
        ))}
      </div>
    </div>
  );
}

function MediaSection({ title, items = [], type = "album" }) {
  if (!items || !items.length) return null;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          {type === "playlist" ? <Disc className="w-6 h-6 text-indigo-500" /> : <Music className="w-6 h-6 text-indigo-500" />}
          {title}
        </h2>
        <button className="text-sm font-bold text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300 uppercase tracking-wider transition-colors">
          Show All
        </button>
      </div>

      <div className="flex gap-6 overflow-x-auto pb-6 snap-x snap-mandatory scrollbar-hide" style={{ scrollbarWidth: "none" }}>
        {items.map((item, index) => (
          <motion.a
            // href={item.url || "#"}
            rel="noopener noreferrer"
            key={item.id || index}
            whileHover={{ y: -6 }}
            className="snap-start flex-none w-[180px] md:w-[200px] group bg-white dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800/50 p-4 rounded-2xl hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors shadow-sm"
          >
            <div className="relative mb-4">
              <img
                src={getHighResImage(item.image)}
                alt={item.title}
                className="w-full aspect-square object-cover rounded-xl shadow-md"
              />
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                whileHover={{ opacity: 1, y: 0 }}
                className="absolute bottom-2 right-2 bg-indigo-500 rounded-full p-3 shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-300"
              >
                <Play className="w-5 h-5 fill-white text-white" />
              </motion.div>
            </div>

            <h3 className="font-semibold text-base mb-1 truncate text-zinc-900 dark:text-zinc-100">
              {item.title}
            </h3>
            
            <div className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
              {item.year && (
                <span className="font-medium bg-zinc-200 dark:bg-zinc-800 px-1.5 py-0.5 rounded text-[10px]">
                  {item.year}
                </span>
              )}
              <p className="truncate flex-1">{item.subtitle}</p>
            </div>
          </motion.a>
        ))}
      </div>
    </div>
  );
}

function SimilarArtists({ artists = [] }) {
  if (!artists || !artists.length) return null;

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Fans also like</h2>
      <div className="flex gap-6 overflow-x-auto pb-4 scrollbar-hide" style={{ scrollbarWidth: "none" }}>
        {artists.map((artist, index) => (
          <motion.div
            key={artist.id || index}
            whileHover={{ scale: 1.05 }}
            className="flex-none w-[140px] text-center group cursor-pointer"
          >
            <img
              src={getHighResImage(artist.image) || fallbackImage}
              alt={artist.name}
              className="w-32 h-32 mx-auto rounded-full object-cover shadow-md group-hover:shadow-xl transition-shadow duration-300 mb-3 border-2 border-transparent group-hover:border-indigo-500"
            />
            <p className="font-semibold text-sm truncate text-zinc-800 dark:text-zinc-200 group-hover:text-indigo-500 transition-colors">
              {artist.name}
            </p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
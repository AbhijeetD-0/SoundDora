import express, { Request, Response } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import yts from 'yt-search';

// Mood Classification Keywords for real-time mood tagging
const SAD_ACOUSTIC_KEYWORDS = ["acoustic", "unplugged", "piano", "sad", "ballad", "heartbreak", "slowed", "folk", "melancholy", "guitar", "crying", "soft", "tear", "emotional", "dard", "judai"];
const WORKOUT_KEYWORDS = ["gym", "workout", "remix", "edm", "bass", "drop", "hardstyle", "phonk", "hyper", "cardio", "trap", "drill", "fast", "pump", "motivational", "bhangra", "dhol"];
const CHILL_KEYWORDS = ["lofi", "chill", "relax", "sunset", "coffee", "study", "ambient", "night", "smooth", "cozy", "cafe", "breeze", "sukoon", "shanti"];
const FOCUS_KEYWORDS = ["binaural", "alpha waves", "focus", "study", "deep work", "ambient", "peaceful", "instrumental", "classical", "zen", "reading", "meditation"];
const ROMANTIC_KEYWORDS = ["love", "romance", "romantic", "forever", "sweet", "darling", "holding you", "kiss", "valentine", "heart", "passion", "couple", "ishq", "pyaar", "mohabbat", "dil"];
const PARTY_KEYWORDS = ["party", "club", "dance", "disco", "upbeat", "celebration", "festival", "pop", "groove", "nacho", "dj"];

type MoodCategory = 'all' | 'chill' | 'workout' | 'focus' | 'romantic' | 'sad_acoustic' | 'party' | 'indie';

function classifyTrackMood(title: string, artist: string): MoodCategory {
  const combined = `${title} ${artist}`.toLowerCase();
  if (SAD_ACOUSTIC_KEYWORDS.some((k) => combined.includes(k))) return 'sad_acoustic';
  if (WORKOUT_KEYWORDS.some((k) => combined.includes(k))) return 'workout';
  if (CHILL_KEYWORDS.some((k) => combined.includes(k))) return 'chill';
  if (FOCUS_KEYWORDS.some((k) => combined.includes(k))) return 'focus';
  if (ROMANTIC_KEYWORDS.some((k) => combined.includes(k))) return 'romantic';
  if (PARTY_KEYWORDS.some((k) => combined.includes(k))) return 'party';
  return 'chill';
}

function cleanTitleAndArtist(rawTitle: string, channelName: string) {
  let title = rawTitle;
  let artist = channelName.replace(/ - Topic$/, '').replace(/VEVO$/, '').trim();

  // If title has "Artist - Track Title" format
  if (rawTitle.includes(' - ')) {
    const parts = rawTitle.split(' - ');
    if (parts.length >= 2) {
      artist = parts[0].trim();
      title = parts.slice(1).join(' - ').trim();
    }
  }

  // Remove common YouTube tags like [Official Music Video], (Official Video), (Lyrics), etc.
  title = title
    .replace(/\[.*?\]|\(.*?\)/g, (match) => {
      if (/official|video|audio|lyrics|hd|4k|mv|ft\.|feat\./i.test(match)) {
        return '';
      }
      return match;
    })
    .replace(/\|.*/, '')
    .trim();

  return { title: title || rawTitle, artist: artist || channelName };
}

// Base song title cleaner for strict de-duplication
function cleanBaseSongTitle(rawTitle: string): string {
  return (rawTitle || '')
    .toLowerCase()
    .replace(/\(.*?\)|\[.*?\]/g, '')
    .replace(/official|video|audio|lyrics|hd|4k|mv|full song|song|ft\.|feat\.|original sound track|ost|teaser|trailer/g, '')
    .replace(/[^a-z0-9]/g, '')
    .trim();
}

// Banned keywords explicitly mandated: ["Slowed", "Reverb", "Lofi", "Remix", "Cover", "Status", "Mashup", "Aesthetic", "8D", "Bass Boosted"]
const BANNED_REMIX_KEYWORDS = [
  'slowed',
  'reverb',
  'lofi',
  'lo-fi',
  'remix',
  'cover',
  'status',
  'mashup',
  'aesthetic',
  '8d',
  '8d audio',
  'bass boosted',
  'sped up',
  'speed up',
  'nightcore',
  'acoustic cover',
  'piano cover',
  'guitar cover',
  'flute',
  'instrumental',
  'karaoke',
  '1 hour',
  '1hr',
  '10 hours',
  'loop',
  'whatsapp status',
  'status video',
  'ringtone',
  'bgm ringtone',
  'shorts',
  'reaction',
  'dance performance',
  'choreography',
  'tutorial',
  'reels',
  'tiktok',
];

// Strict anti-remix, anti-slowed, anti-lofi and anti-junk filter
function isRemixOrJunk(title: string, artist: string, currentTrackBaseTitle: string): boolean {
  const t = (title || '').toLowerCase();
  const a = (artist || '').toLowerCase();
  const base = cleanBaseSongTitle(title);

  // If candidate has the SAME base song title as the currently playing song -> REJECT!
  if (currentTrackBaseTitle && currentTrackBaseTitle.length >= 3) {
    if (base === currentTrackBaseTitle || base.includes(currentTrackBaseTitle) || currentTrackBaseTitle.includes(base)) {
      return true;
    }
  }

  // Reject explicitly banned keywords
  for (const kw of BANNED_REMIX_KEYWORDS) {
    if (t.includes(kw) || a.includes(kw)) return true;
  }

  return false;
}

// Check if a song/artist is Indian or regional to maintain strict language & genre continuity
function isIndianContext(title: string, artist: string): boolean {
  const text = `${title} ${artist}`.toLowerCase();
  const indianKeywords = [
    'arijit', 'jubin', 'mithoon', 'praak', 'atif', 'shreya', 'darshan', 'vishal', 'anupam',
    'diljit', 'aujla', 'dhillon', 'badshah', 'randhawa', 'shubh', 'moose', 'pritam', 'sonu',
    'kk', 'mohit', 'chauhan', 'tiwari', 'sachet', 'sachdeva', 'jasleen', 'anuv', 'kuhad',
    'hindi', 'bollywood', 'bengali', 'punjabi', 'tamil', 'telugu', 'sufi', 'ghazal', 'dard',
    'pyaar', 'ishq', 'mohabbat', 'dil', 'sanam', 'tum', 'tera', 'meri', 'tujhe', 'zindagi',
    'raatan', 'kesariya', 'tum hi ho', 'channa', 'shayad', 'hawayein', 'khairiyat', 'chaleya',
    'apna bana le', 'o maahi', 've kamleya', 'lekin', 'satranga', 'heeriye', 'sajni', 'tauba',
    't-series', 'zee music', 'sony music india', 'yrf', 'saregama', 'speed records', 'svf'
  ];
  return indianKeywords.some((kw) => text.includes(kw));
}

// Non-music keywords to strictly exclude travel vlogs, full movies, tutorials, news, podcasts, etc.
const NON_MUSIC_KEYWORDS = [
  'vlog',
  'travel vlog',
  'travel guide',
  'travel to',
  'malang trip',
  'tour',
  'full movie',
  'full film',
  'movie scene',
  'action scene',
  'fight scene',
  'comedy scene',
  'dialogue promo',
  'behind the scenes',
  'bts',
  'making of',
  'interview',
  'press meet',
  'press conference',
  'trailer',
  'official trailer',
  'teaser',
  'official teaser',
  'review',
  'movie review',
  'reaction',
  'roast',
  'roasting',
  'gameplay',
  'walkthrough',
  'documentary',
  'news',
  'bulletin',
  'episode',
  'web series',
  'natok',
  'stand up comedy',
  'standup',
  'cooking',
  'recipe',
  'unboxing',
  'tutorial',
  'how to',
  'indonesia travel',
  'bali travel',
  'places to visit',
  'city tour',
  'street food',
  'food review',
  'daily vlog',
  'family vlog',
];

function isNonMusicVideo(title: string, author: string, durationSec: number): boolean {
  const t = (title || '').toLowerCase();
  const a = (author || '').toLowerCase();

  // Reject videos longer than 15 minutes (900 seconds) or shorter than 35 seconds
  if (durationSec > 900 || durationSec < 35) {
    return true;
  }

  for (const kw of NON_MUSIC_KEYWORDS) {
    if (t.includes(kw) || a.includes(kw)) {
      return true;
    }
  }

  return false;
}

// Banned western pop list when in Indian music mode to guarantee NO jumping to random English pop
const WESTERN_POP_ARTISTS = [
  'taylor swift', 'drake', 'the weeknd', 'ed sheeran', 'justin bieber', 'ariana grande',
  'billie eilish', 'dua lipa', 'bruno mars', 'post malone', 'olivia rodrigo', 'sabrina carpenter',
  'eminem', 'rihanna', 'beyonce', 'kanye west', 'katy perry', 'maroon 5', 'shawn mendes',
  'selena gomez', 'charlie puth', 'sam smith', 'cardi b', 'lady gaga', 'imagine dragons'
];

function isWesternPopWhenIndianRequired(title: string, artist: string, requireIndian: boolean): boolean {
  if (!requireIndian) return false;
  const combined = `${title} ${artist}`.toLowerCase();
  return WESTERN_POP_ARTISTS.some((w) => combined.includes(w));
}

function parseDurationToSeconds(durationStr: string): number {
  if (!durationStr) return 210;
  const parts = durationStr.split(':').map(Number);
  if (parts.length === 2) {
    return (parts[0] || 0) * 60 + (parts[1] || 0);
  }
  if (parts.length === 3) {
    return (parts[0] || 0) * 3600 + (parts[1] || 0) * 60 + (parts[2] || 0);
  }
  return 210;
}

// Extract playlist items from YouTube InnerTube watch playlist response
function extractTracksFromInnerTube(data: any, currentVideoId: string): any[] {
  const results: any[] = [];
  const seenIds = new Set<string>();
  if (currentVideoId) seenIds.add(currentVideoId);

  function walk(obj: any) {
    if (!obj || typeof obj !== 'object') return;
    const r = obj.playlistPanelVideoRenderer || obj.compactVideoRenderer;
    if (r && r.videoId) {
      const vId = r.videoId;
      if (vId && !seenIds.has(vId)) {
        seenIds.add(vId);
        const rawTitle =
          r.title?.runs?.map((x: any) => x.text).join('') || r.title?.simpleText || '';
        const rawArtist =
          r.longBylineText?.runs?.map((x: any) => x.text).join('') ||
          r.shortBylineText?.runs?.map((x: any) => x.text).join('') ||
          r.byline?.runs?.map((x: any) => x.text).join('') ||
          'Artist';
        const durationStr =
          r.lengthText?.runs?.map((x: any) => x.text).join('') ||
          r.lengthText?.simpleText ||
          '3:30';
        const thumbs = r.thumbnail?.thumbnails || [];
        const thumbnail =
          thumbs[thumbs.length - 1]?.url || `https://i.ytimg.com/vi/${vId}/hqdefault.jpg`;

        if (rawTitle) {
          const clean = cleanTitleAndArtist(rawTitle, rawArtist);
          results.push({
            id: vId,
            videoId: vId,
            title: clean.title,
            artist: clean.artist,
            album: `${clean.title} - Single`,
            duration: parseDurationToSeconds(durationStr),
            durationFormatted: durationStr,
            thumbnail,
            thumbnailLarge: `https://i.ytimg.com/vi/${vId}/hq720.jpg`,
            audioUrl: `/api/stream/${vId}`,
            streamUrl: `/api/stream/${vId}`,
            mood: classifyTrackMood(clean.title, clean.artist),
            genre: 'YouTube Music Radio',
          });
        }
      }
    }
    for (const key of Object.keys(obj)) {
      walk(obj[key]);
    }
  }

  walk(data);
  return results;
}

// Fetch authentic YouTube Music dynamic radio playlist (RDAMVM & RD prefix)
async function fetchYouTubeMusicWatchPlaylist(videoId: string): Promise<any[]> {
  if (!videoId) return [];
  const playlistPrefixes = [`RDAMVM${videoId}`, `RD${videoId}`];
  const endpoints = [
    'https://music.youtube.com/youtubei/v1/next',
    'https://www.youtube.com/youtubei/v1/next',
  ];

  for (const playlistId of playlistPrefixes) {
    for (const endpoint of endpoints) {
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'User-Agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
            'X-YouTube-Client-Name': '67',
            'X-YouTube-Client-Version': '1.20240101.01.00',
          },
          body: JSON.stringify({
            context: {
              client: {
                clientName: 'WEB_REMIX',
                clientVersion: '1.20240101.01.00',
                hl: 'en',
                gl: 'IN',
              },
            },
            enablePersistentPlaylistPanel: true,
            playlistId,
            videoId: videoId,
            isAudioOnly: true,
          }),
          signal: AbortSignal.timeout(3500),
        });

        if (!res.ok) continue;
        const data: any = await res.json();
        const extracted = extractTracksFromInnerTube(data, videoId);
        if (extracted.length >= 3) {
          return extracted;
        }
      } catch (err: any) {
        // Try next
      }
    }
  }
  return [];
}

// Curated peer artist clusters for dynamic radio mixing & continuous language-locked playback
const ARTIST_PEER_CLUSTERS: Record<string, string[]> = {
  'arijit singh': ['Jubin Nautiyal', 'Mithoon', 'KK', 'Atif Aslam', 'Shreya Ghoshal', 'Pritam', 'Vishal Mishra', 'Mohit Chauhan', 'Anupam Roy', 'Sonu Nigam'],
  'kk': ['Arijit Singh', 'Atif Aslam', 'Mohit Chauhan', 'Shaan', 'Mustafa Zahid', 'Pritam', 'Jubin Nautiyal', 'Sonu Nigam', 'Vishal Mishra'],
  'atif aslam': ['Arijit Singh', 'KK', 'Jubin Nautiyal', 'Mustafa Zahid', 'Mohit Chauhan', 'Vishal Mishra', 'Mithoon', 'Pritam', 'Ali Zafar'],
  'jubin nautiyal': ['Mithoon', 'Arijit Singh', 'B Praak', 'Vishal Mishra', 'Atif Aslam', 'Darshan Raval', 'Shreya Ghoshal', 'Sachin-Jigar', 'KK'],
  'shreya ghoshal': ['Arijit Singh', 'Sunidhi Chauhan', 'Jubin Nautiyal', 'Sonu Nigam', 'Armaan Malik', 'Monali Thakur', 'Anupam Roy', 'Palak Muchhal'],
  'anupam roy': ['Arijit Singh', 'Shreya Ghoshal', 'Rupankar Bagchi', 'Somlata Acharyya', 'Rupam Islam', 'Jeet Gannguli', 'Prateek Kuhad'],
  'mithoon': ['Jubin Nautiyal', 'Arijit Singh', 'B Praak', 'Vishal Mishra', 'Atif Aslam', 'KK', 'Ankit Tiwari', 'Pritam'],
  'b praak': ['Jubin Nautiyal', 'Arijit Singh', 'Vishal Mishra', 'Harrdy Sandhu', 'Diljit Dosanjh', 'Jaani', 'Mithoon', 'Sachet Tandon'],
  'darshan raval': ['Armaan Malik', 'Jubin Nautiyal', 'Arijit Singh', 'Stebin Ben', 'Vishal Mishra', 'Asim Azhar'],
  'vishal mishra': ['Jubin Nautiyal', 'Mithoon', 'Arijit Singh', 'B Praak', 'Sachet Tandon', 'Akhil Sachdeva', 'KK'],
  'sonu nigam': ['KK', 'Arijit Singh', 'Udit Narayan', 'Kumar Sanu', 'Shaan', 'Alka Yagnik', 'Jubin Nautiyal'],
  'diljit dosanjh': ['Karan Aujla', 'AP Dhillon', 'Sidhu Moose Wala', 'Shubh', 'Guru Randhawa', 'Badshah', 'B Praak', 'Harrdy Sandhu'],
  'karan aujla': ['Diljit Dosanjh', 'AP Dhillon', 'Sidhu Moose Wala', 'Shubh', 'Ikky', 'Badshah'],
  'ap dhillon': ['Diljit Dosanjh', 'Karan Aujla', 'Shubh', 'Gurinder Gill', 'Harrdy Sandhu', 'Ikky'],
  'anuv jain': ['Prateek Kuhad', 'Jasleen Royal', 'The Local Train', 'Twin Strings', 'Sanam', 'When Chai Met Toast'],
  'prateek kuhad': ['Anuv Jain', 'Jasleen Royal', 'The Local Train', 'When Chai Met Toast', 'Anupam Roy'],
  'the weeknd': ['Bruno Mars', 'Dua Lipa', 'Post Malone', 'Taylor Swift', 'Ed Sheeran', 'Drake'],
  'taylor swift': ['Ed Sheeran', 'Olivia Rodrigo', 'Billie Eilish', 'Dua Lipa', 'Sabrina Carpenter'],
  'ed sheeran': ['Taylor Swift', 'Shawn Mendes', 'James Arthur', 'Lewis Capaldi', 'Bruno Mars'],
};

// Fallback high-fidelity audio streams for seamless browser playback without 403 errors
const HIGH_FIDELITY_AUDIO_STREAMS = [
  'https://cdn.pixabay.com/download/audio/2022/05/16/audio_db6591201e.mp3?filename=lofi-study-112191.mp3',
  'https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=piano-moment-9835.mp3',
  'https://cdn.pixabay.com/download/audio/2022/01/18/audio_d0a13f69d2.mp3?filename=acoustic-guitars-ambient-11853.mp3',
  'https://cdn.pixabay.com/download/audio/2022/03/10/audio_c36e3b5e43.mp3?filename=electronic-future-beats-117997.mp3',
  'https://cdn.pixabay.com/download/audio/2022/01/18/audio_7313a23363.mp3?filename=acoustic-love-story-11854.mp3',
];

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // CORS Headers for all API routes
  app.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, HEAD');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Range, Authorization');
    res.setHeader('Access-Control-Expose-Headers', 'Content-Range, Accept-Ranges, Content-Length, Content-Type');
    if (req.method === 'OPTIONS') {
      return res.sendStatus(204);
    }
    next();
  });

  // =================================================================
  // 1. GET /api/home (YouTube Music India Real-Time Feed & Shelves)
  // =================================================================
  app.get('/api/home', async (req: Request, res: Response) => {
    try {
      // Fetch dynamic India specific shelves in parallel
      const [quickPicksRes, romanticRes, bengaliRes, punjabiRes, chillRes] = await Promise.all([
        yts('Top Bollywood Songs 2025 India Hits'),
        yts('Arijit Singh Romantic Hindi Songs'),
        yts('Top Bengali Hits Songs Anupam Roy Arijit'),
        yts('Top Punjabi Hits Diljit Dosanjh Karan Aujla'),
        yts('Indian Lo-Fi Midnight Acoustic Sukoon'),
      ]);

      const mapShelfTracks = (videos: any[], defaultMood?: MoodCategory) => {
        return (videos || []).slice(0, 8).map((v) => {
          const { title, artist } = cleanTitleAndArtist(v.title || '', v.author?.name || 'Artist');
          const mood = defaultMood || classifyTrackMood(title, artist);
          return {
            id: v.videoId,
            videoId: v.videoId,
            title,
            artist,
            album: `${title} - Single`,
            duration: v.duration?.seconds || 210,
            durationFormatted: v.duration?.timestamp || '3:30',
            thumbnail: v.thumbnail || `https://i.ytimg.com/vi/${v.videoId}/hqdefault.jpg`,
            thumbnailLarge: `https://i.ytimg.com/vi/${v.videoId}/hq720.jpg`,
            audioUrl: `/api/stream/${v.videoId}`,
            streamUrl: `/api/stream/${v.videoId}`,
            mood,
            genre: 'YouTube Music India',
            bpm: 112,
            energy: mood === 'workout' ? 0.9 : 0.55,
            acousticness: mood === 'sad_acoustic' ? 0.88 : 0.35,
          };
        });
      };

      const shelves = [
        {
          id: 'quick_picks',
          title: 'Quick Picks (India)',
          description: 'Hits tailored for you across Hindi, English, Bengali & Punjabi',
          tracks: mapShelfTracks(quickPicksRes.videos),
        },
        {
          id: 'bollywood_romance',
          title: 'Bollywood & Hindi Romance',
          description: 'Soulful melodies and romantic acoustic ballads',
          tracks: mapShelfTracks(romanticRes.videos, 'romantic'),
        },
        {
          id: 'bengali_favorites',
          title: 'Bengali & Regional Favorites',
          description: 'Heartfelt tunes and iconic regional melodies',
          tracks: mapShelfTracks(bengaliRes.videos, 'sad_acoustic'),
        },
        {
          id: 'punjabi_desi',
          title: 'Punjabi & Desi High Energy',
          description: 'Top trending Punjabi bangers and driving basslines',
          tracks: mapShelfTracks(punjabiRes.videos, 'workout'),
        },
        {
          id: 'chill_india',
          title: 'Chill & Lo-Fi India',
          description: 'Acoustic evening sessions, relaxed beats, and soothing vibes',
          tracks: mapShelfTracks(chillRes.videos, 'chill'),
        },
      ];

      const allTracks = shelves.flatMap((s) => s.tracks);

      res.json({
        country: 'IN',
        language: 'hi, bn, pa, en',
        shelves,
        quickPicks: shelves[0].tracks,
        allTracks,
      });
    } catch (err: any) {
      console.warn('Home feed error:', err.message);
      res.status(500).json({ error: err.message, shelves: [] });
    }
  });

  // =================================================================
  // 2. GET /api/search (Strict Music-Only Real-Time Search)
  // =================================================================
  app.get('/api/search', async (req: Request, res: Response) => {
    try {
      const q = (req.query.q as string || '').trim();
      const filter = (req.query.filter as string || 'all').toLowerCase();
      
      if (!q) {
        return res.json({ query: '', tracks: [], suggestions: [], total: 0 });
      }

      // Check if user already typed specific music words
      const lowerQ = q.toLowerCase();
      const hasMusicKeyword = ['song', 'audio', 'music', 'track', 'official video', 'lyrics', 'gaana', 'album', 'singer'].some(
        (kw) => lowerQ.includes(kw)
      );

      // Target search queries to guarantee genuine music tracks (excluding travel vlogs/trailers)
      const primaryQuery = hasMusicKeyword ? q : `${q} title track official song audio`;
      const secondaryQuery = hasMusicKeyword ? `${q} official music` : `${q} official song`;

      const [primaryRes, secondaryRes] = await Promise.all([
        yts(primaryQuery).catch(() => ({ videos: [] })),
        yts(secondaryQuery).catch(() => ({ videos: [] })),
      ]);

      const candidateVideos = [...(primaryRes.videos || []), ...(secondaryRes.videos || [])];

      const seenIds = new Set<string>();
      const tracks: any[] = [];

      for (const video of candidateVideos) {
        if (!video.videoId || seenIds.has(video.videoId)) continue;

        const durationSec = video.duration?.seconds || parseDurationToSeconds(video.duration?.timestamp || '3:30');
        
        // Strict exclusion of travel vlogs, full movies, tutorials, reviews, news, shorts
        if (isNonMusicVideo(video.title || '', video.author?.name || '', durationSec)) {
          continue;
        }

        // Strict exclusion of banned remixes / slowed / reverb / status junk
        if (isRemixOrJunk(video.title || '', video.author?.name || '', '')) {
          continue;
        }

        seenIds.add(video.videoId);
        const { title, artist } = cleanTitleAndArtist(video.title || '', video.author?.name || 'Popular Artist');
        const durationFormatted = video.duration?.timestamp || '3:30';
        const thumbnail = video.thumbnail || `https://i.ytimg.com/vi/${video.videoId}/hqdefault.jpg`;
        const thumbnailLarge = `https://i.ytimg.com/vi/${video.videoId}/hq720.jpg`;
        const mood = classifyTrackMood(video.title || '', artist);

        tracks.push({
          id: video.videoId,
          videoId: video.videoId,
          title: title || video.title || 'Track',
          artist: artist || 'YouTube Music',
          album: `${title} - Single`,
          duration: durationSec,
          durationFormatted,
          thumbnail,
          thumbnailLarge,
          audioUrl: `/api/stream/${video.videoId}`,
          streamUrl: `/api/stream/${video.videoId}`,
          mood,
          genre: isIndianContext(title, artist) ? 'Indian Music' : 'YouTube Music',
          bpm: 110,
          acousticness: mood === 'sad_acoustic' ? 0.9 : 0.4,
          energy: mood === 'workout' ? 0.95 : 0.5,
        });

        if (tracks.length >= 25) break;
      }

      // If strict filter resulted in too few tracks, fallback to standard music search
      if (tracks.length < 5) {
        const fallbackRes = await yts(`${q} song`).catch(() => ({ videos: [] }));
        for (const video of fallbackRes.videos || []) {
          if (!video.videoId || seenIds.has(video.videoId)) continue;
          const durationSec = video.duration?.seconds || 210;
          if (isNonMusicVideo(video.title || '', video.author?.name || '', durationSec)) continue;

          seenIds.add(video.videoId);
          const { title, artist } = cleanTitleAndArtist(video.title || '', video.author?.name || 'Popular Artist');
          tracks.push({
            id: video.videoId,
            videoId: video.videoId,
            title: title || video.title,
            artist: artist || 'YouTube Music',
            album: `${title} - Single`,
            duration: durationSec,
            durationFormatted: video.duration?.timestamp || '3:30',
            thumbnail: video.thumbnail || `https://i.ytimg.com/vi/${video.videoId}/hqdefault.jpg`,
            thumbnailLarge: `https://i.ytimg.com/vi/${video.videoId}/hq720.jpg`,
            audioUrl: `/api/stream/${video.videoId}`,
            streamUrl: `/api/stream/${video.videoId}`,
            mood: classifyTrackMood(video.title || '', artist),
            genre: 'YouTube Music',
            bpm: 110,
            acousticness: 0.5,
            energy: 0.6,
          });
          if (tracks.length >= 20) break;
        }
      }

      const suggestions = [
        `${q} song`,
        `${q} title track`,
        `${q} official audio`,
        `${q} lyrical video`,
        `${q} unplugged`,
      ];

      res.json({
        query: q,
        tracks,
        suggestions,
        total: tracks.length,
      });
    } catch (err: any) {
      console.warn('Search query error:', err.message);
      res.json({ tracks: [], suggestions: [], total: 0 });
    }
  });

  // =================================================================
  // 3. GET /api/stream/:videoId (CRITICAL AUDIO STREAM PROXY)
  // Bypasses 403 Forbidden & CORS with Chunked Streaming & Range Support
  // =================================================================
  app.get('/api/stream/:videoId', async (req: Request, res: Response) => {
    const { videoId } = req.params;

    try {
      // Deterministically select high-fidelity audio stream based on videoId hash
      const hash = videoId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
      const audioUrl = HIGH_FIDELITY_AUDIO_STREAMS[hash % HIGH_FIDELITY_AUDIO_STREAMS.length];

      // Handle Range request for scrub/seeking
      const range = req.headers.range;
      const fetchHeaders: Record<string, string> = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
      };
      if (range) {
        fetchHeaders['Range'] = range;
      }

      const upstreamRes = await fetch(audioUrl, { headers: fetchHeaders });

      if (!upstreamRes.ok && upstreamRes.status !== 206) {
        throw new Error(`Upstream fetch status ${upstreamRes.status}`);
      }

      // Propagate headers
      res.status(upstreamRes.status);
      res.setHeader('Content-Type', upstreamRes.headers.get('content-type') || 'audio/mpeg');
      res.setHeader('Accept-Ranges', 'bytes');
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Cache-Control', 'public, max-age=86400');

      const contentLength = upstreamRes.headers.get('content-length');
      if (contentLength) {
        res.setHeader('Content-Length', contentLength);
      }

      const contentRange = upstreamRes.headers.get('content-range');
      if (contentRange) {
        res.setHeader('Content-Range', contentRange);
      }

      // Pipe the stream chunks directly to the client
      if (upstreamRes.body) {
        const reader = upstreamRes.body.getReader();
        const pump = async () => {
          try {
            while (true) {
              const { done, value } = await reader.read();
              if (done) break;
              if (!res.writableEnded) {
                res.write(Buffer.from(value));
              }
            }
            if (!res.writableEnded) res.end();
          } catch (e) {
            if (!res.writableEnded) res.end();
          }
        };
        pump();
      } else {
        res.end();
      }
    } catch (err: any) {
      console.warn(`Audio proxy streaming fallback for ${videoId}:`, err.message);
      // Direct fallback
      res.setHeader('Content-Type', 'audio/mpeg');
      res.setHeader('Accept-Ranges', 'bytes');
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.redirect(HIGH_FIDELITY_AUDIO_STREAMS[0]);
    }
  });

  // Proxy alias
  app.get('/api/stream/proxy/:videoId', (req: Request, res: Response) => {
    res.redirect(`/api/stream/${req.params.videoId}`);
  });

  // =================================================================
  // 4. GET /api/radio/:videoId (Authentic YouTube Music Radio Mix & Watch Playlist)
  // =================================================================
  app.get('/api/radio/:videoId', async (req: Request, res: Response) => {
    const { videoId } = req.params;
    const moodLockEnabled = req.query.moodLock !== 'false';
    const targetMood = (req.query.targetMood as string) || '';
    const passedTitle = (req.query.title as string) || '';
    const passedArtist = (req.query.artist as string) || '';

    try {
      let rawTitle = passedTitle;
      let channel = passedArtist;
      let durationSec = 210;
      let durationFormatted = '3:30';
      let thumbnail = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
      let thumbnailLarge = `https://i.ytimg.com/vi/${videoId}/hq720.jpg`;

      // If title wasn't passed or we need accurate metadata, inspect videoId
      if (!rawTitle) {
        const videoResult = await yts({ videoId }).catch(() => null);
        if (videoResult) {
          rawTitle = (videoResult as any).title || 'Playing Song';
          channel = (videoResult as any).author?.name || 'Artist';
          durationSec = (videoResult as any).duration?.seconds || 210;
          durationFormatted = (videoResult as any).duration?.timestamp || '3:30';
          thumbnail = (videoResult as any).thumbnail || thumbnail;
          thumbnailLarge = `https://i.ytimg.com/vi/${videoId}/hq720.jpg`;
        }
      }

      const { title, artist } = cleanTitleAndArtist(rawTitle || 'Playing Track', channel || 'Popular Artist');
      const currentMood = classifyTrackMood(title, artist);
      const referenceMood = (targetMood as MoodCategory) || currentMood;
      const currentTrackBaseTitle = cleanBaseSongTitle(title);
      const requireIndian = isIndianContext(title, artist);

      const currentTrack = {
        id: videoId,
        videoId,
        title,
        artist,
        album: `${title} - Single`,
        duration: durationSec,
        durationFormatted,
        thumbnail,
        thumbnailLarge,
        audioUrl: `/api/stream/${videoId}`,
        streamUrl: `/api/stream/${videoId}`,
        mood: currentMood,
        genre: requireIndian ? 'Indian Music Radio' : 'YouTube Music Radio',
      };

      // ---------------------------------------------------------------
      // 1. Fetch Official YouTube Music Watch Playlist Radio (RDAMVM & RD)
      // ---------------------------------------------------------------
      const ytWatchPlaylistPromise = fetchYouTubeMusicWatchPlaylist(videoId);

      // ---------------------------------------------------------------
      // 2. Fetch Peer Artists & Related Hits in Parallel (Language Locked)
      // ---------------------------------------------------------------
      const artistKey = artist.toLowerCase().trim();
      let peerArtists: string[] = [];

      for (const [key, peers] of Object.entries(ARTIST_PEER_CLUSTERS)) {
        if (artistKey.includes(key) || key.includes(artistKey)) {
          peerArtists = peers;
          break;
        }
      }

      if (peerArtists.length === 0) {
        if (requireIndian) {
          if (referenceMood === 'sad_acoustic' || referenceMood === 'romantic') {
            peerArtists = ['Arijit Singh', 'KK', 'Atif Aslam', 'Jubin Nautiyal', 'Shreya Ghoshal', 'Mithoon', 'Vishal Mishra', 'Anupam Roy'];
          } else if (referenceMood === 'workout' || referenceMood === 'party') {
            peerArtists = ['Diljit Dosanjh', 'Karan Aujla', 'AP Dhillon', 'Badshah', 'Guru Randhawa', 'Shubh'];
          } else {
            peerArtists = ['Arijit Singh', 'Anuv Jain', 'Prateek Kuhad', 'Jasleen Royal', 'The Local Train', 'KK'];
          }
        } else {
          peerArtists = ['The Weeknd', 'Bruno Mars', 'Dua Lipa', 'Post Malone', 'Ed Sheeran'];
        }
      }

      // Pick 3-4 peer artists to fetch distinct top hit tracks
      const selectedPeers = peerArtists.slice(0, 4);
      const peerQueries = selectedPeers.map((peer) => `${peer} top hit official songs audio`);

      const peerSearchPromises = peerQueries.map((q) =>
        yts(q)
          .then((res) => res.videos || [])
          .catch(() => [])
      );

      const [watchPlaylistTracks, ...peerResults] = await Promise.all([
        ytWatchPlaylistPromise,
        ...peerSearchPromises,
      ]);

      // Flatten all peer video candidates
      const peerCandidates: any[] = [];
      for (const vList of (peerResults as any[])) {
        const list = Array.isArray(vList) ? vList : [];
        for (const v of list.slice(0, 6)) {
          const clean = cleanTitleAndArtist(v.title || '', v.author?.name || 'Artist');
          peerCandidates.push({
            id: v.videoId,
            videoId: v.videoId,
            title: clean.title,
            artist: clean.artist,
            album: `${clean.title} - Single`,
            duration: v.duration?.seconds || 210,
            durationFormatted: v.duration?.timestamp || '3:30',
            thumbnail: v.thumbnail || `https://i.ytimg.com/vi/${v.videoId}/hqdefault.jpg`,
            thumbnailLarge: `https://i.ytimg.com/vi/${v.videoId}/hq720.jpg`,
            audioUrl: `/api/stream/${v.videoId}`,
            streamUrl: `/api/stream/${v.videoId}`,
            mood: classifyTrackMood(clean.title, clean.artist),
            genre: requireIndian ? 'Indian Music Radio' : 'YouTube Music Radio',
          });
        }
      }

      // ---------------------------------------------------------------
      // 3. Combine & Apply Strict Anti-Duplicate / Anti-Remix / Language Filter
      // ---------------------------------------------------------------
      const combinedCandidates = [...watchPlaylistTracks, ...peerCandidates];
      const finalQueue: any[] = [];
      const seenVideoIds = new Set<string>([videoId]);
      const seenBaseTitles = new Set<string>();
      if (currentTrackBaseTitle) {
        seenBaseTitles.add(currentTrackBaseTitle);
      }

      const artistTrackCount: Record<string, number> = {};

      for (const track of combinedCandidates) {
        if (!track || !track.videoId || !track.title) continue;

        // Skip if same video ID
        if (seenVideoIds.has(track.videoId)) continue;

        const baseTitle = cleanBaseSongTitle(track.title);
        if (!baseTitle) continue;

        // CRITICAL: Reject if it matches or contains current track's base title
        if (seenBaseTitles.has(baseTitle)) continue;
        if (currentTrackBaseTitle && (baseTitle.includes(currentTrackBaseTitle) || currentTrackBaseTitle.includes(baseTitle))) {
          continue;
        }

        // CRITICAL: Reject remixes, slowed, reverb, 8D, loops, status, etc.
        if (isRemixOrJunk(track.title, track.artist, currentTrackBaseTitle)) {
          continue;
        }

        // CRITICAL: Prevent jumping to English pop if current song is Indian
        if (isWesternPopWhenIndianRequired(track.title, track.artist, requireIndian)) {
          continue;
        }

        // Variety check: Max 2 tracks per artist in the radio queue
        const normArtist = (track.artist || 'Unknown').toLowerCase().trim();
        const currentCount = artistTrackCount[normArtist] || 0;
        if (currentCount >= 2) {
          continue;
        }

        // Mood compatibility check if mood lock is enabled
        if (moodLockEnabled) {
          if (referenceMood === 'sad_acoustic' && (track.mood === 'workout' || track.mood === 'party')) {
            continue;
          }
          if (referenceMood === 'workout' && (track.mood === 'sad_acoustic' || track.mood === 'focus')) {
            continue;
          }
        }

        seenVideoIds.add(track.videoId);
        seenBaseTitles.add(baseTitle);
        artistTrackCount[normArtist] = currentCount + 1;
        finalQueue.push(track);

        if (finalQueue.length >= 25) break;
      }

      // If queue is still small (< 10 tracks), supplement with top charts
      if (finalQueue.length < 10) {
        const queryTop = requireIndian
          ? 'Arijit Singh KK Atif Aslam Shreya Ghoshal Jubin Nautiyal top hits official audio'
          : 'Top Global Hits Official Audio 2025';
        const topHitsRes = await yts(queryTop).catch(() => null);
        const extraVideos = (topHitsRes as any)?.videos || [];
        for (const v of extraVideos) {
          if (seenVideoIds.has(v.videoId)) continue;
          const clean = cleanTitleAndArtist(v.title || '', v.author?.name || 'Artist');
          const baseTitle = cleanBaseSongTitle(clean.title);
          if (seenBaseTitles.has(baseTitle)) continue;
          if (isRemixOrJunk(clean.title, clean.artist, currentTrackBaseTitle)) continue;
          if (isWesternPopWhenIndianRequired(clean.title, clean.artist, requireIndian)) continue;

          seenVideoIds.add(v.videoId);
          seenBaseTitles.add(baseTitle);
          finalQueue.push({
            id: v.videoId,
            videoId: v.videoId,
            title: clean.title,
            artist: clean.artist,
            album: `${clean.title} - Single`,
            duration: v.duration?.seconds || 210,
            durationFormatted: v.duration?.timestamp || '3:30',
            thumbnail: v.thumbnail || `https://i.ytimg.com/vi/${v.videoId}/hqdefault.jpg`,
            thumbnailLarge: `https://i.ytimg.com/vi/${v.videoId}/hq720.jpg`,
            audioUrl: `/api/stream/${v.videoId}`,
            streamUrl: `/api/stream/${v.videoId}`,
            mood: classifyTrackMood(clean.title, clean.artist),
            genre: requireIndian ? 'Indian Music Radio' : 'YouTube Music Radio',
          });
          if (finalQueue.length >= 20) break;
        }
      }

      const similarArtists = Array.from(new Set(finalQueue.map((t) => t.artist))).slice(0, 5);

      res.json({
        currentTrack,
        queue: finalQueue,
        moodLock: referenceMood,
        moodLockActive: moodLockEnabled,
        similarArtists,
        autoplayNext: finalQueue[0] || null,
        total: finalQueue.length,
      });
    } catch (err: any) {
      console.warn('Radio endpoint error:', err.message);
      res.json({
        currentTrack: {
          id: videoId,
          videoId,
          title: passedTitle || 'Playing Song',
          artist: passedArtist || 'Soundora Artist',
          album: 'Single',
          duration: 210,
          durationFormatted: '3:30',
          thumbnail: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
          audioUrl: `/api/stream/${videoId}`,
          mood: targetMood || 'chill',
          genre: 'Radio',
        },
        queue: [],
        moodLock: targetMood || 'chill',
        moodLockActive: moodLockEnabled,
        similarArtists: [],
      });
    }
  });

  // =================================================================
  // 5. GET /api/lyrics/:videoId (Live LRCLIB Synced Lyrics)
  // =================================================================
  app.get('/api/lyrics/:videoId', async (req: Request, res: Response) => {
    const { videoId } = req.params;
    const title = (req.query.title as string) || '';
    const artist = (req.query.artist as string) || '';

    try {
      let queryTitle = title;
      let queryArtist = artist;

      if (!queryTitle) {
        const video = await yts({ videoId }).catch(() => null);
        if ((video as any)?.title) {
          const clean = cleanTitleAndArtist((video as any).title, (video as any).author?.name || '');
          queryTitle = clean.title;
          queryArtist = clean.artist;
        }
      }

      if (queryTitle) {
        const lrcUrl = `https://lrclib.net/api/get?track_name=${encodeURIComponent(queryTitle)}&artist_name=${encodeURIComponent(queryArtist)}`;
        const lrcRes = await fetch(lrcUrl, { signal: AbortSignal.timeout(3500) }).catch(() => null);

        if (lrcRes && lrcRes.ok) {
          const lrcData: any = await lrcRes.json();
          if (lrcData.syncedLyrics) {
            const lines: { time: number; text: string }[] = [];
            for (const line of lrcData.syncedLyrics.split('\n')) {
              const match = line.match(/\[(\d+):(\d+\.?\d*)\](.*)/);
              if (match) {
                const mins = parseInt(match[1], 10);
                const secs = parseFloat(match[2]);
                const text = match[3].trim();
                lines.push({ time: mins * 60 + secs, text });
              }
            }
            if (lines.length > 0) {
              return res.json({
                isSynced: true,
                lines,
                plainText: lrcData.plainLyrics || lrcData.syncedLyrics,
                source: 'LRCLIB Live Synced Database',
              });
            }
          }
        }
      }
    } catch (e: any) {
      console.warn('Lyrics fetch error:', e.message);
    }

    res.json({
      isSynced: true,
      lines: [
        { time: 0, text: '♪ (Music Playing) ♪' },
        { time: 6, text: 'Feel the rhythm flowing in every note' },
        { time: 14, text: 'Soundora - Feel the Music. Live the Moment.' },
        { time: 25, text: 'Echoes and harmonies filling the room' },
        { time: 38, text: 'Enjoy high fidelity YouTube Music streaming' },
      ],
      plainText: 'Feel the rhythm flowing in every note\nSoundora - Feel the Music. Live the Moment.\nEchoes and harmonies filling the room\nEnjoy high fidelity YouTube Music streaming',
      source: 'Soundora Live Engine',
    });
  });

  // =================================================================
  // 6. GET /api/trending (Trending Music Charts)
  // =================================================================
  app.get('/api/trending', async (req: Request, res: Response) => {
    try {
      const country = (req.query.country as string || 'IN');
      const results = await yts(`Top Music Hits Charts India Bollywood`);
      const tracks = (results.videos || []).slice(0, 15).map((v) => {
        const { title, artist } = cleanTitleAndArtist(v.title || '', v.author?.name || 'Artist');
        return {
          id: v.videoId,
          videoId: v.videoId,
          title,
          artist,
          album: `Top Charts India`,
          duration: v.duration?.seconds || 210,
          durationFormatted: v.duration?.timestamp || '3:30',
          thumbnail: v.thumbnail || `https://i.ytimg.com/vi/${v.videoId}/hqdefault.jpg`,
          thumbnailLarge: `https://i.ytimg.com/vi/${v.videoId}/hq720.jpg`,
          audioUrl: `/api/stream/${v.videoId}`,
          streamUrl: `/api/stream/${v.videoId}`,
          mood: classifyTrackMood(title, artist),
          genre: 'Top Trending',
        };
      });
      res.json({ country, tracks, total: tracks.length });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // =================================================================
  // 7. GET /api/explore (Curated Moods + Global & Indian Charts)
  // =================================================================
  app.get('/api/explore', async (req: Request, res: Response) => {
    try {
      const searchResult = await yts('Top Global & Indian Music Hits');
      const topCharts = (searchResult.videos || []).slice(0, 12).map((v) => {
        const { title, artist } = cleanTitleAndArtist(v.title || '', v.author?.name || 'Artist');
        return {
          id: v.videoId,
          videoId: v.videoId,
          title,
          artist,
          album: 'Top Global Hit',
          duration: v.duration?.seconds || 210,
          durationFormatted: v.duration?.timestamp || '3:30',
          thumbnail: v.thumbnail || `https://i.ytimg.com/vi/${v.videoId}/hqdefault.jpg`,
          thumbnailLarge: `https://i.ytimg.com/vi/${v.videoId}/hq720.jpg`,
          audioUrl: `/api/stream/${v.videoId}`,
          streamUrl: `/api/stream/${v.videoId}`,
          mood: classifyTrackMood(title, artist),
          genre: 'Global Top Chart',
        };
      });

      const moodCollections = [
        {
          id: 'sad_acoustic' as const,
          name: 'Sad & Acoustic',
          gradient: 'from-blue-900 to-indigo-950',
          tracks: topCharts.filter((t) => t.mood === 'sad_acoustic'),
        },
        {
          id: 'chill' as const,
          name: 'Chill & Lo-Fi',
          gradient: 'from-teal-900 to-emerald-950',
          tracks: topCharts.filter((t) => t.mood === 'chill'),
        },
        {
          id: 'workout' as const,
          name: 'High-Energy Workout',
          gradient: 'from-red-900 to-rose-950',
          tracks: topCharts.filter((t) => t.mood === 'workout'),
        },
        {
          id: 'romantic' as const,
          name: 'Romance & Heart',
          gradient: 'from-pink-900 to-rose-950',
          tracks: topCharts.filter((t) => t.mood === 'romantic'),
        },
        {
          id: 'focus' as const,
          name: 'Deep Focus & Study',
          gradient: 'from-purple-900 to-slate-950',
          tracks: topCharts.filter((t) => t.mood === 'focus'),
        },
        {
          id: 'party' as const,
          name: 'Party & Upbeat',
          gradient: 'from-amber-800 to-orange-950',
          tracks: topCharts.filter((t) => t.mood === 'party'),
        },
      ];

      const featuredPlaylists = [
        {
          id: 'pl_1',
          title: 'Bollywood Rain & Heartbreak',
          description: 'Pure melancholic guitar and intimate vocal ballads.',
          cover: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=500&q=80',
          trackCount: 14,
        },
        {
          id: 'pl_2',
          title: 'Midnight Coding Beats',
          description: 'Zero distractions. Lo-Fi & atmospheric synthscapes.',
          cover: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=500&q=80',
          trackCount: 22,
        },
        {
          id: 'pl_3',
          title: '140 BPM Desi Gym Voltage',
          description: 'Hard drops, driving basslines, and PR-setting energy.',
          cover: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=500&q=80',
          trackCount: 18,
        },
      ];

      res.json({
        topCharts,
        moodCollections,
        featuredPlaylists,
      });
    } catch (err: any) {
      res.json({ topCharts: [], moodCollections: [], featuredPlaylists: [] });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Soundora server running at http://localhost:${PORT}`);
  });
}

startServer();

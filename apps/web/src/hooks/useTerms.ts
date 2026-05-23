import { usePlayerStore } from '@/store/usePlayerStore';

const terms = {
  // Navigation
  navHome: { brainrot: 'Sigma Lair 🤫', normal: 'Home' },
  navSearch: { brainrot: 'Seek Rizz 🔍', normal: 'Search' },
  navLibrary: { brainrot: 'Aura Vault 🌀', normal: 'Your Library' },
  navLore: { brainrot: 'Sigma Dictionary 📖', normal: 'Slang Guide 📖' },
  navSettings: { brainrot: 'Looksmaxxing 🪞', normal: 'Settings' },
  navLogout: { brainrot: 'Exit Ohio 💀', normal: 'Log out' },
  navLogin: { brainrot: 'Acquire Rizz 🔑', normal: 'Log in / Sign up' },
  navVisualizer: { brainrot: 'Aura Scope ⚡', normal: 'Visualizer' },
  btnCreatePlaylist: { brainrot: 'Spawn Sigma Mix 🧪', normal: 'Create Playlist' },
  btnLikedSongs: { brainrot: 'Gyatt Bangers 🔥', normal: 'Liked Songs' },

  // Player controls
  playerShuffle: { brainrot: 'Ohio Mode', normal: 'Shuffle' },
  playerRepeat: { brainrot: 'Mew Mode 🤫', normal: 'Repeat' },
  playerLikeActive: { brainrot: 'High Aura Banger!', normal: 'Liked!' },
  playerLikeInactive: { brainrot: 'Rizz up this track', normal: 'Like this track' },
  playerVolume: { brainrot: 'Aura Level', normal: 'Volume' },

  // Queue
  queueTitle: { brainrot: 'Rizzler\'s Lineup 📋', normal: 'Queue 📋' },
  queueClear: { brainrot: 'Yeet All 🗑️', normal: 'Clear Queue 🗑️' },
  queueRemove: { brainrot: 'Banish', normal: 'Remove' },
  queueEmpty: { brainrot: 'No Rizz in sight. Queue some heat! 💀', normal: 'Your queue is empty. Add some tracks!' },

  // Home page
  homeGreeting: { brainrot: 'Wake up, Sigma 🗿', normal: 'Welcome Back' },
  homeTrending: { brainrot: 'SKIBIDI HITS (Trending in Ohio) 🔥', normal: 'Trending Now 🔥' },
  homeLatest: { brainrot: 'FRESH RIZZ (Certified Sigmas Only) ⚡', normal: 'Latest Hits ⚡' },

  // Search page
  searchPlaceholder: { brainrot: 'Scan the Skibidi Database... 🔍', normal: 'Search for songs, albums, artists... 🔍' },
  searchBrowse: { brainrot: 'Browse the Vault 🌀', normal: 'Browse All' },
  searchSongs: { brainrot: '🔥 Banger Tracks', normal: 'Songs' },
  searchAlbums: { brainrot: '💿 Absolute Cook-ups', normal: 'Albums' },
  searchPlaylists: { brainrot: '📂 Custom Brainrot Mixes', normal: 'Playlists' },
  searchArtists: { brainrot: '🐐 Legendary Sigmas', normal: 'Artists' },
  searchEmptyTitle: { brainrot: 'Zero Aura Detected 💀', normal: 'No results found' },
  searchEmptyDesc: { brainrot: 'Try looking for other brainwaves.', normal: 'Please check your spelling or search for another track.' },

  // Library page
  libraryGuestTitle: { brainrot: 'Secure the Aura Vault 🌀', normal: 'Access Your Library' },
  libraryGuestDesc: { brainrot: 'Log in to summon your hoarded bangers.', normal: 'Log in to view your playlists and liked songs.' },
  libraryGuestBtn: { brainrot: 'Claim Vault Access', normal: 'Log In' },
  libraryTitle: { brainrot: 'Aura Vault 🌀', normal: 'Your Library' },
  libraryLiked: { brainrot: 'Gyatt Bangers 🔥', normal: 'Liked Songs' },
  filterAll: { brainrot: 'Pure Hits', normal: 'All' },
  filterPlaylists: { brainrot: 'Sigma Mixes', normal: 'Playlists' },
  sortName: { brainrot: 'Vibe Name', normal: 'Name' },
  sortCount: { brainrot: 'Banger Count', normal: 'Songs Count' },
  orderAsc: { brainrot: 'Rising Aura', normal: 'Date Added' },
  orderDesc: { brainrot: 'Down from Ohio', normal: 'Reverse' },
  playlistDelete: { brainrot: 'Vaporize Cook-up', normal: 'Delete Playlist' },
  libraryEmpty: { brainrot: 'Zero Aura in Vault 💀', normal: 'Your Library is empty' },

  // Liked page
  likedGuestTitle: { brainrot: 'Sigma W Likes 🗿', normal: 'Liked Songs' },
  likedGuestDesc: { brainrot: 'Log in to summon your custom high-aura playlist.', normal: 'Log in to view your liked songs.' },
  likedGuestBtn: { brainrot: 'Claim Aura Now', normal: 'Log In' },
  likedTitle: { brainrot: 'Sigma W Likes 🗿', normal: 'Liked Songs' },
  likedEmptyTitle: { brainrot: 'Aura Vault Empty 💀', normal: 'No liked songs yet' },
  likedEmptyDesc: { brainrot: 'You have liked 0 tracks. Start exploring to rizz up your library!', normal: 'Songs you like will appear here. Start exploring!' },
  likedEmptyBtn: { brainrot: 'Rizz Up Your Library', normal: 'Find Songs' },

  // Playlist detail page
  playlistError: { brainrot: 'Could not decode this Sigma database 💀', normal: 'Could not load playlist' },
  playlistEmpty: { brainrot: 'Zero Aura. This playlist contains no bangers.', normal: 'This playlist has no songs yet.' },

  // Modals
  modalCreateTitle: { brainrot: 'Spawn Sigma Mix 🧪', normal: 'Create Playlist' },
  modalCreateNameLabel: { brainrot: 'Vibe Identifier', normal: 'Name' },
  modalCreateNamePlaceholder: { brainrot: 'Enter legendary title...', normal: 'My Playlist #1' },
  modalCreateDescLabel: { brainrot: 'Lore / Rizz Context (optional)', normal: 'Description (optional)' },
  modalCreateDescPlaceholder: { brainrot: 'Write the lore behind this legendary cook-up...', normal: 'Give your playlist a description...' },
  modalCreateCancel: { brainrot: 'Abort Mission', normal: 'Cancel' },
  modalCreateSubmit: { brainrot: 'Manifest Vibe', normal: 'Create' },
  modalCreateLoading: { brainrot: 'Cooking...', normal: 'Creating...' },
  modalAddTitle: { brainrot: 'Smuggle Into Sigma Mix 🤫', normal: 'Add to Playlist' },
  modalAddEmpty: { brainrot: 'No active cook-ups. Spawn a mix in the Sigma Vault first!', normal: 'No playlists. Create one in your Library to add songs!' },
  modalAddCancel: { brainrot: 'Abort smuggling', normal: 'Cancel' },
  confirmLogout: { brainrot: 'Are you sure you want to exit Ohio? 💀', normal: 'Are you sure you want to log out?' },
  btnPlayAll: { brainrot: 'Blast Full Aura 🔊', normal: 'Play All' },
  btnQueuePlaylist: { brainrot: 'Yeet to Lineup 📋', normal: 'Queue Collection' },
  homeFeaturedPlaylists: { brainrot: 'Skibidi Premium Cook-ups 📂', normal: 'Featured Playlists 📂' },
  btnSaveToLibrary: { brainrot: 'Smuggle Vibe 📦', normal: 'Add to My Playlist' },
  btnCreateAndImport: { brainrot: 'Spawn new mix with this aura 🧪', normal: 'Create new playlist and import' },
  lblMergeDivider: { brainrot: 'Or merge vibes with... 🌀', normal: 'Or add to existing playlist' },
};

export type TermKey = keyof typeof terms;

export const useTerms = () => {
  const isBrainrotMode = usePlayerStore((state) => state.isBrainrotMode);

  const t = (key: TermKey): string => {
    return isBrainrotMode ? terms[key].brainrot : terms[key].normal;
  };

  // Helper for text with dynamic values
  const getModalAddDesc = (songName: string): string => {
    return isBrainrotMode
      ? `Transmitting "${songName}" aura into...`
      : `Adding "${songName}" to...`;
  };

  return { t, isBrainrotMode, getModalAddDesc };
};

# Mobile Application Architecture & Implementation Plan (Expo)

This document outlines the strategic implementation plan for adding a native mobile application (`apps/mobile`) to the existing Turborepo monorepo using **Expo**. By utilizing Expo and React Native, we can share data contracts, Zod schemas, types, and state patterns from the Next.js web application while building a premium, high-performance, truly native player experience.

---

## 1. Architectural Strategy & Monorepo Integration

We will locate the mobile application at `apps/mobile`. Thanks to Turborepo, the app will directly reference our shared packages (`typescript-config`, `eslint-config`, and most importantly `contracts`).

```text
├── apps/
│   ├── api/                # Express backend
│   ├── web/                # Next.js web application
│   └── mobile/             # <-- [NEW] Expo Mobile Application
├── packages/
│   ├── contracts/          # Shared Zod schemas & TypeScript types
│   ├── db/                 # Prisma DB schema & client
│   └── typescript-config/  # Shared tsconfigs
```

### Monorepo Symlink Support (Metro Bundler)
Expo uses the **Metro** bundler instead of Webpack/Vite/Turbopack. By default, Metro does not resolve files outside its project root or follow symlinks (which are standard in npm/yarn/pnpm monorepos).

To support monorepos, we will customize `apps/mobile/metro.config.js` to look for package dependencies in the workspace root `node_modules` and dynamically watch packages under `packages/`.

---

## 2. Core Tech Stack for `apps/mobile`

| Layer | Technology | Rationale |
| :--- | :--- | :--- |
| **Core Framework** | **Expo (SDK 51+)** | Managed workflow allows fast iteration, simple OTA updates, and native modules without manual Xcode/Android Studio configuration. |
| **Navigation** | **Expo Router** | File-based routing that perfectly mirrors Next.js App Router conventions (layouts, dynamic parameters, tabs). |
| **Styling** | **NativeWind (v4)** | Translates Tailwind v4 styles directly into React Native stylesheets. Keeps the dark-zinc theme look-and-feel identical between web and native. |
| **Audio Engine** | **`react-native-track-player`** | The industry standard for music apps. Operates as a native background service, preventing OS termination and providing lock screen controls. |
| **State Management** | **Zustand** | Matches `apps/web` state management. Easily stores credentials, playing tracks, and queues. |
| **Data Fetching** | **TanStack Query & Axios** | Coordinates caching, background refetching, and pagination of Saavn API results and internal backend APIs. |
| **Local Storage** | **`expo-secure-store` & SQLite** | Securely stores JWTs; SQLite provides rapid indexing of downloaded offline tracks. |

---

## 3. Implementation Blueprint (Phases)

```mermaid
graph TD
    A[Phase 1: Expo Workspace Setup] --> B[Phase 2: Auth & Contract Binding]
    B --> C[Phase 3: Background Audio Engine]
    C --> D[Phase 4: Premium UI & Expo Router]
    D --> E[Phase 5: Offline Downloads & Caching]
```

### Phase 1: Setup & Monorepo Wiring
1. **Initialize the Expo App**: Set up the project skeleton.
2. **Configure Metro**: Set up workspace package mapping.
3. **Configure Tailwind/NativeWind**: Configure global CSS inside `global.css` and map classes.

### Phase 2: Auth, Storage & API Binding
1. **Persistent Authentication**: Replace web `localStorage` with `expo-secure-store` for JWT persistence.
2. **Contract Re-use**: Import `RegisterSchema`, `LoginSchema`, and `AddSongToPlaylistSchema` from `@ganegan/contracts` to validate user inputs natively.
3. **Axios Interceptor**: Construct an Axios client pointing to `NEXT_PUBLIC_BACKEND_API`, reading tokens dynamically from Secure Store.

### Phase 3: Background Audio Service (`react-native-track-player`)
A normal browser tab handles audio through HTML5, but mobile OS systems kill background processes. We must use a true native player.

1. **Install Player Dependencies**:
   ```bash
   npx expo install react-native-track-player
   ```
2. **Register Background Service**: Create a background playback service that connects device OS lock screens, headphone buttons, and Bluetooth device controls with our app.
3. **Create the Zustand Player Connector**: Bind our global player state controls (`play`, `pause`, `skip`) directly to `TrackPlayer` API methods.

### Phase 4: UI & Navigation
We will use **Expo Router** to construct a sleek, premium dark-themed layout matching the web app.

* **`/app/_layout.tsx`**: Root layout setting up providers (Zustand, React Query, ThemeProvider).
* **`/app/(tabs)/`**: File structure containing bottom navigation:
  * **`index.tsx`**: Home Dashboard (recently played, top songs, tailored suggestions).
  * **`search.tsx`**: Unified Saavn + Local DB search with category pills.
  * **`library.tsx`**: Liked songs and user-created playlists.
* **`/app/playlist/[id].tsx`**: Dynamic screen displaying playlist songs, description, and action buttons (Play, Shuffle, Download).
* **`/components/MiniPlayer.tsx`**: Floating persistent audio bar visible at the bottom of the screens.
* **`/components/FullPlayer.tsx`**: Swipeable high-fidelity player screen with full scrubbing capabilities, album artwork, and volume adjustments.

### Phase 5: Offline Support & Caching
One of the major benefits of a native app is the ability to download files for offline listening.

1. **Download Handler**: Use `expo-file-system` to stream music files directly from Saavn CDNs and store them locally:
   ```typescript
   import * as FileSystem from 'expo-file-system';
   const localPath = `${FileSystem.documentDirectory}tracks/${trackId}.mp3`;
   await FileSystem.downloadAsync(streamUrl, localPath);
   ```
2. **SQLite Registry**: Index downloaded songs, storing track metadata (title, artist, album art image uri) locally in an SQLite database so users can browse their downloaded library with zero internet access.

---

## 4. Code & Configuration Reference

### A. Monorepo Metro Configuration (`metro.config.js`)
To resolve imports from our packages under `packages/contracts`, use this workspace-aware configuration:

```javascript
const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

// Find the project and workspace root directories
const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, '../..');

const config = getDefaultConfig(projectRoot);

// 1. Watch all files in the monorepo workspace root
config.watchFolders = [workspaceRoot];

// 2. Force Metro to resolve dependencies from the workspace root node_modules
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
  path.resolve(workspaceRoot, 'node_modules'),
];

// 3. Force Metro to prioritize local symlinks and workspace packages
config.resolver.disableHierarchicalLookup = true;

module.exports = config;
```

### B. Background Audio Service (`playbackService.ts`)
Create this in the root to handle background OS interruptions:

```typescript
import TrackPlayer, { Event, State } from 'react-native-track-player';

export async function PlaybackService() {
  TrackPlayer.addEventListener(Event.RemotePlay, () => TrackPlayer.play());
  TrackPlayer.addEventListener(Event.RemotePause, () => TrackPlayer.pause());
  TrackPlayer.addEventListener(Event.RemoteNext, () => TrackPlayer.skipToNext());
  TrackPlayer.addEventListener(Event.RemotePrevious, () => TrackPlayer.skipToPrevious());
  TrackPlayer.addEventListener(Event.RemoteSeek, (event) => TrackPlayer.seekTo(event.position));
  
  // Pause playback when headphones are unplugged
  TrackPlayer.addEventListener(Event.PlaybackActiveTrackChanged, async (event) => {
    // Sync with active UI state
  });
}
```

### C. Unified Zustand Native Audio Store (`usePlayerStore.ts`)
Bridge your React Native application UI directly to the `TrackPlayer` hardware layer:

```typescript
import { create } from 'zustand';
import TrackPlayer, { State, usePlaybackState } from 'react-native-track-player';

interface PlayerState {
  isPlaying: boolean;
  activeTrack: any | null;
  queue: any[];
  playTrack: (track: any) => Promise<void>;
  togglePlay: () => Promise<void>;
  next: () => Promise<void>;
  prev: () => Promise<void>;
}

export const usePlayerStore = create<PlayerState>((set, get) => ({
  isPlaying: false,
  activeTrack: null,
  queue: [],

  playTrack: async (track) => {
    await TrackPlayer.reset();
    const formattedTrack = {
      id: track.id,
      url: track.downloadUrl, // Streaming link (or local file path if offline)
      title: track.name,
      artist: track.primaryArtists || 'Unknown Artist',
      artwork: track.image?.[2]?.url || 'https://via.placeholder.com/500',
    };
    
    await TrackPlayer.add([formattedTrack]);
    await TrackPlayer.play();
    set({ isPlaying: true, activeTrack: track });
  },

  togglePlay: async () => {
    const state = await TrackPlayer.getPlaybackState();
    if (state.state === State.Playing) {
      await TrackPlayer.pause();
      set({ isPlaying: false });
    } else {
      await TrackPlayer.play();
      set({ isPlaying: true });
    }
  },

  next: async () => {
    await TrackPlayer.skipToNext().catch(() => {});
  },

  prev: async () => {
    await TrackPlayer.skipToPrevious().catch(() => {});
  }
}));
```

---

## 5. Verification, Testing & Build Strategy

To build, inspect, and deploy the application, we will adopt the following pipelines:

1. **Local Development (Expo Go)**:
   * Fastest feedback loop for UI, navigation, and state logic.
   * *Limitation*: Standard Expo Go does not include the custom native code for `react-native-track-player`.
2. **Development Builds (`expo-dev-client`)**:
   * We will build a custom launcher build that incorporates all our custom native audio player plugins.
   * Command to build local simulator development clients:
     ```bash
     npx expo run:ios
     npx expo run:android
     ```
3. **Distribution & EAS (Expo Application Services)**:
   * **EAS Build**: Offloads compilation (Xcode/Gradle) to Expo's secure cloud servers, meaning we do not require a physical macOS machine locally to compile iOS `.ipa` installation bundles.
   * **OTA (Over-The-Air) Updates via EAS Update**: Allows us to hot-fix JS UI/CSS code instantly without making users download a new store update.

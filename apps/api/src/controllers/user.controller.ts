import { Response } from 'express';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../middlewares/auth.middleware';
import { 
  LikeSongInput, 
  CreatePlaylistInput, 
  AddSongToPlaylistInput 
} from '@repo/contracts';

// Liked Songs
export const likeSong = async (req: AuthRequest, res: Response) => {
  try {
    const { saavnId }: LikeSongInput = req.body;
    const userId = req.userId!;

    const existing = await prisma.likedSong.findUnique({
      where: { userId_saavnId: { userId, saavnId } }
    });

    if (existing) {
      return res.status(200).json(existing);
    }

    const likedSong = await prisma.likedSong.create({
      data: { saavnId, userId },
    });

    res.status(201).json(likedSong);
  } catch (error) {
    res.status(500).json({ message: 'Error liking song', error });
  }
};

export const unlikeSong = async (req: AuthRequest, res: Response) => {
  try {
    const saavnId = req.params.saavnId as string;
    const userId = req.userId!;

    await prisma.likedSong.delete({
      where: { userId_saavnId: { userId, saavnId } },
    });

    res.status(200).json({ message: 'Song unliked' });
  } catch (error) {
    res.status(500).json({ message: 'Error unliking song', error });
  }
};

export const getLikedSongs = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const likedSongs = await prisma.likedSong.findMany({
      where: { userId },
    });
    res.json(likedSongs);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching liked songs', error });
  }
};

// Playlists
export const createPlaylist = async (req: AuthRequest, res: Response) => {
  try {
    const { name, description }: CreatePlaylistInput = req.body;
    const userId = req.userId!;

    const playlist = await prisma.playlist.create({
      data: { name, description, userId },
    });

    res.status(201).json(playlist);
  } catch (error) {
    res.status(500).json({ message: 'Error creating playlist', error });
  }
};

export const getUserPlaylists = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const playlists = await prisma.playlist.findMany({
      where: { userId },
      include: { songs: true },
    });
    res.json(playlists);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching playlists', error });
  }
};

export const getPlaylistById = async (req: AuthRequest, res: Response) => {
  try {
    const playlistId = req.params.playlistId as string;
    const userId = req.userId!;

    const playlist = await prisma.playlist.findUnique({
      where: { id: playlistId },
      include: { songs: true },
    });

    if (!playlist) {
      return res.status(404).json({ message: 'Playlist not found' });
    }

    if (playlist.userId !== userId) {
      return res.status(403).json({ message: 'Not authorized to view this playlist' });
    }

    res.json(playlist);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching playlist', error });
  }
};

export const addSongToPlaylist = async (req: AuthRequest, res: Response) => {
  try {
    const { playlistId, saavnId }: AddSongToPlaylistInput = req.body;
    
    const playlistSong = await prisma.playlistSong.create({
      data: { playlistId, saavnId },
    });

    res.status(201).json(playlistSong);
  } catch (error) {
    res.status(500).json({ message: 'Error adding song to playlist', error });
  }
};

export const deletePlaylist = async (req: AuthRequest, res: Response) => {
  try {
    const playlistId = req.params.playlistId as string;
    const userId = req.userId!;

    const playlist = await prisma.playlist.findUnique({
      where: { id: playlistId },
    });

    if (!playlist || playlist.userId !== userId) {
      return res.status(403).json({ message: 'Not authorized to delete this playlist' });
    }

    await prisma.playlistSong.deleteMany({
      where: { playlistId },
    });

    await prisma.playlist.delete({
      where: { id: playlistId },
    });

    res.status(200).json({ message: 'Playlist deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting playlist', error });
  }
};

export const removeSongFromPlaylist = async (req: AuthRequest, res: Response) => {
  try {
    const playlistId = req.params.playlistId as string;
    const saavnId = req.params.saavnId as string;
    const userId = req.userId!;

    const playlist = await prisma.playlist.findUnique({
      where: { id: playlistId },
    });

    if (!playlist || playlist.userId !== userId) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await prisma.playlistSong.delete({
      where: { playlistId_saavnId: { playlistId, saavnId } },
    });

    res.status(200).json({ message: 'Song removed from playlist' });
  } catch (error) {
    res.status(500).json({ message: 'Error removing song from playlist', error });
  }
};

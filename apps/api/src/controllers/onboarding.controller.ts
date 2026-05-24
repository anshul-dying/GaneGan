import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';

export const getOnboardingMetadata = async (req: Request, res: Response): Promise<void> => {
  try {
    // Perform parallel queries to fetch onboarding metadata from PostgreSQL
    const [languages, genres, moods] = await Promise.all([
      prisma.onboardingLanguage.findMany({
        include: {
          artists: true
        },
        orderBy: {
          name: 'asc'
        }
      }),
      prisma.onboardingGenre.findMany({
        orderBy: {
          name: 'asc'
        }
      }),
      prisma.onboardingMood.findMany({
        orderBy: {
          name: 'asc'
        }
      })
    ]);

    res.json({
      languages,
      genres,
      moods
    });
  } catch (err: any) {
    console.error('Failed to fetch onboarding metadata:', err);
    res.status(500).json({
      message: 'Failed to fetch onboarding options from database.',
      error: err.message || err
    });
  }
};

export const searchArtists = async (req: Request, res: Response): Promise<void> => {
  try {
    const query = req.query.query as string;
    if (!query || query.trim() === '') {
      res.json([]);
      return;
    }

    // Fetch matching artists from MusicBrainz API with required User-Agent using native fetch
    const response = await fetch(
      `https://musicbrainz.org/ws/2/artist?query=artist:${encodeURIComponent(query)}&fmt=json&limit=10`,
      {
        headers: {
          'User-Agent': 'RizzifyMusicPlayer/1.0.0 ( anshuldying@gmail.com )'
        }
      }
    );

    if (!response.ok) {
      throw new Error(`MusicBrainz API returned status ${response.status}`);
    }

    const data = await response.json();
    const mbArtists = data.artists || [];

    // Map MusicBrainz results to a structured format matching our OnboardingArtist UI shape
    const formatted = mbArtists.map((a: any) => ({
      mbid: a.id,
      name: a.name,
      avatar: `https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=150&h=150&fit=crop&q=80`, // General microphone/artist aesthetic photo
      category: a.country ? `Country: ${a.country}` : 'Global Artist',
      disambiguation: a.disambiguation || undefined
    }));

    res.json(formatted);
  } catch (err: any) {
    console.error('Failed to search MusicBrainz artists:', err);
    res.status(500).json({
      message: 'Failed to search global artists catalog.',
      error: err.message || err
    });
  }
};

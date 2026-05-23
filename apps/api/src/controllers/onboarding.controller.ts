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

import { Router } from 'express';
import { getOnboardingMetadata, searchArtists } from '../controllers/onboarding.controller';

const router = Router();

// GET /api/onboarding/meta - Retrieves dynamic database metadata for onboarding options
router.get('/meta', getOnboardingMetadata);

// GET /api/onboarding/search-artists?query=... - Searches the global MusicBrainz database for artists
router.get('/search-artists', searchArtists);

export default router;

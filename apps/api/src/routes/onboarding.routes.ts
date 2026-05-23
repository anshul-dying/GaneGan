import { Router } from 'express';
import { getOnboardingMetadata } from '../controllers/onboarding.controller';

const router = Router();

// GET /api/onboarding/meta - Retrieves dynamic database metadata for onboarding options
router.get('/meta', getOnboardingMetadata);

export default router;

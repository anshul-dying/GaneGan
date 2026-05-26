import { Router } from 'express';
import { register, login, getCurrentUser, googleLogin } from '../controllers/auth.controller';
import { validate } from '../middlewares/validate.middleware';
import { authenticate } from '../middlewares/auth.middleware';
import { LoginSchema, RegisterSchema } from '@repo/contracts';

const router = Router();

router.post('/register', validate(RegisterSchema), register);
router.post('/login', validate(LoginSchema), login);
router.post('/google', googleLogin);
router.get('/me', authenticate, getCurrentUser);

export default router;

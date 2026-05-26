import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware';
import { 
  likeSong, 
  unlikeSong, 
  getLikedSongs, 
  createPlaylist, 
  getUserPlaylists, 
  getPlaylistById,
  addSongToPlaylist,
  addSongsToPlaylistBulk,
  deletePlaylist,
  removeSongFromPlaylist,
  updateProfile,
  updatePassword,
  deleteAccount
} from '../controllers/user.controller';
import { validate } from '../middlewares/validate.middleware';
import { 
  LikeSongSchema, 
  CreatePlaylistSchema, 
  AddSongToPlaylistSchema,
  UpdateProfileSchema,
  UpdatePasswordSchema
} from '@repo/contracts';

const router = Router();

// Public routes
router.get('/playlists/:playlistId', getPlaylistById);

router.use(authenticate);

router.patch('/profile', validate(UpdateProfileSchema), updateProfile);
router.patch('/password', validate(UpdatePasswordSchema), updatePassword);
router.delete('/', deleteAccount);

router.post('/like', validate(LikeSongSchema), likeSong);
router.delete('/like/:saavnId', unlikeSong);
router.get('/liked', getLikedSongs);

router.post('/playlists', validate(CreatePlaylistSchema), createPlaylist);
router.get('/playlists', getUserPlaylists);
router.post('/playlists/add', validate(AddSongToPlaylistSchema), addSongToPlaylist);
router.post('/playlists/bulk-add', addSongsToPlaylistBulk);
router.delete('/playlists/:playlistId', deletePlaylist);
router.delete('/playlists/:playlistId/songs/:saavnId', removeSongFromPlaylist);

export default router;

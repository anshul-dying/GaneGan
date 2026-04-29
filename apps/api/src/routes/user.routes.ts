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
  deletePlaylist,
  removeSongFromPlaylist
} from '../controllers/user.controller';
import { validate } from '../middlewares/validate.middleware';
import { 
  LikeSongSchema, 
  CreatePlaylistSchema, 
  AddSongToPlaylistSchema 
} from '@repo/contracts';

const router = Router();

router.use(authenticate);

router.post('/like', validate(LikeSongSchema), likeSong);
router.delete('/like/:saavnId', unlikeSong);
router.get('/liked', getLikedSongs);

router.post('/playlists', validate(CreatePlaylistSchema), createPlaylist);
router.get('/playlists', getUserPlaylists);
router.get('/playlists/:playlistId', getPlaylistById);
router.post('/playlists/add', validate(AddSongToPlaylistSchema), addSongToPlaylist);
router.delete('/playlists/:playlistId', deletePlaylist);
router.delete('/playlists/:playlistId/songs/:saavnId', removeSongFromPlaylist);

export default router;

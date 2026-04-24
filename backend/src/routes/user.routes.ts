import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware';
import { 
  likeSong, 
  unlikeSong, 
  getLikedSongs, 
  createPlaylist, 
  getUserPlaylists, 
  addSongToPlaylist 
} from '../controllers/user.controller';

const router = Router();

router.use(authenticate);

router.post('/like', likeSong);
router.delete('/like/:saavnId', unlikeSong);
router.get('/liked', getLikedSongs);

router.post('/playlists', createPlaylist);
router.get('/playlists', getUserPlaylists);
router.post('/playlists/add', addSongToPlaylist);

export default router;

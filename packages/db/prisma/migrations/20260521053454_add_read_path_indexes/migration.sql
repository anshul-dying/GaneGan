-- CreateIndex
CREATE INDEX "LikedSong_userId_createdAt_idx" ON "LikedSong"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "Playlist_userId_createdAt_idx" ON "Playlist"("userId", "createdAt");

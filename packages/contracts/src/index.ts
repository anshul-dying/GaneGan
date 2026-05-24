import { z, ZodError } from "zod";

export { z, ZodError };

export const RegisterSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().optional(),
});
// ... rest same
export const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const LikeSongSchema = z.object({
  saavnId: z.string(),
});

export const CreatePlaylistSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
});

export const UpdateProfileSchema = z.object({
  name: z.string().min(1).optional(),
  email: z.string().email().optional(),
  preferredLanguages: z.array(z.string()).optional(),
  preferredArtists: z.array(z.string()).optional(),
  preferredArtistMbids: z.array(z.string()).optional(),
});

export const UpdatePasswordSchema = z.object({
  currentPassword: z.string().min(6),
  newPassword: z.string().min(6),
});

export const AddSongToPlaylistSchema = z.object({
  playlistId: z.string().uuid(),
  saavnId: z.string(),
});

export type RegisterInput = z.infer<typeof RegisterSchema>;
export type LoginInput = z.infer<typeof LoginSchema>;
export type LikeSongInput = z.infer<typeof LikeSongSchema>;
export type CreatePlaylistInput = z.infer<typeof CreatePlaylistSchema>;
export type UpdateProfileInput = z.infer<typeof UpdateProfileSchema>;
export type UpdatePasswordInput = z.infer<typeof UpdatePasswordSchema>;
export type AddSongToPlaylistInput = z.infer<typeof AddSongToPlaylistSchema>;

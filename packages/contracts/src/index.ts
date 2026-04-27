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

export const AddSongToPlaylistSchema = z.object({
  playlistId: z.string().uuid(),
  saavnId: z.string(),
});

export type RegisterInput = z.infer<typeof RegisterSchema>;
export type LoginInput = z.infer<typeof LoginSchema>;
export type LikeSongInput = z.infer<typeof LikeSongSchema>;
export type CreatePlaylistInput = z.infer<typeof CreatePlaylistSchema>;
export type AddSongToPlaylistInput = z.infer<typeof AddSongToPlaylistSchema>;

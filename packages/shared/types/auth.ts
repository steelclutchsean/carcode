import { z } from 'zod';

export const UserRoleSchema = z.enum(['ADMIN', 'MANAGER', 'CREATOR', 'REVIEWER', 'VIEWER']);

export type UserRole = z.infer<typeof UserRoleSchema>;

export const TeamRoleSchema = z.enum(['OWNER', 'ADMIN', 'MEMBER']);

export type TeamRole = z.infer<typeof TeamRoleSchema>;

// Register Schema
export const RegisterSchema = z.object({
  email: z.string().email(),
  name: z.string().min(2).max(100),
  password: z.string().min(8).max(100),
});

export type RegisterInput = z.infer<typeof RegisterSchema>;

// Login Schema
export const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

export type LoginInput = z.infer<typeof LoginSchema>;

// Update User Schema
export const UpdateUserSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  avatar: z.string().url().optional(),
  role: UserRoleSchema.optional(),
});

export type UpdateUserInput = z.infer<typeof UpdateUserSchema>;

// Create Team Schema
export const CreateTeamSchema = z.object({
  name: z.string().min(2).max(100),
  slug: z.string().min(2).max(50).regex(/^[a-z0-9-]+$/),
});

export type CreateTeamInput = z.infer<typeof CreateTeamSchema>;

// Invite Team Member Schema
export const InviteTeamMemberSchema = z.object({
  email: z.string().email(),
  role: TeamRoleSchema.default('MEMBER'),
});

export type InviteTeamMemberInput = z.infer<typeof InviteTeamMemberSchema>;

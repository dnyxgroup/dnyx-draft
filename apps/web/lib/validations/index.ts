import { z } from 'zod';
import { parseGitHub } from '../import/github';

export const documentSchema = z.object({
  title: z.string().min(1, 'Document title is required').max(100),
  content: z.string(),
  tags: z.array(z.string()).optional(),
  isFavorite: z.boolean().optional(),
});

export const githubImportSchema = z.object({
  url: z
    .string()
    .url('Please enter a valid URL')
    .refine((value) => {
      try {
        parseGitHub(value);
        return true;
      } catch {
        return false;
      }
    }, 'Enter a valid GitHub HTTPS URL.'),
});

export const shareSnapshotSchema = z.object({
  title: z.string().min(1),
  content: z.string().min(1, 'Cannot share empty document'),
  canEdit: z.boolean().optional(),
  expiresInDays: z.number().min(1).max(90).default(30),
});

export type DocumentInput = z.infer<typeof documentSchema>;
export type GitHubImportInput = z.infer<typeof githubImportSchema>;
export type ShareSnapshotInput = z.infer<typeof shareSnapshotSchema>;

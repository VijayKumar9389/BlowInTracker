import type { Job, Folder, JobStatus, JobPhoto } from "@prisma/client";

export type { Job, Folder, JobStatus, JobPhoto };

export type JobWithPhotos = Job & {
  photos: JobPhoto[];
};

export type FolderWithRelations = Folder & {
  children: FolderWithRelations[];
  jobs: JobWithPhotos[];
};

export type FilterType = "all" | "waiting" | "ready" | "in_progress" | "complete" | "flagged";

import { prisma } from "@/lib/db";
import { JobsPageClient } from "./client";
import type { FolderWithRelations, JobWithPhotos } from "@/lib/types";

export const dynamic = "force-dynamic";

const jobsWithPhotos = {
  include: { photos: true },
};

async function getFoldersWithJobs(): Promise<FolderWithRelations[]> {
  const folders = await prisma.folder.findMany({
    where: { parentId: null },
    include: {
      jobs: jobsWithPhotos,
      children: {
        include: {
          jobs: jobsWithPhotos,
          children: {
            include: {
              jobs: jobsWithPhotos,
              children: {
                include: {
                  jobs: jobsWithPhotos,
                  children: {
                    include: { jobs: jobsWithPhotos, children: true },
                  },
                },
              },
            },
          },
        },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  return folders as FolderWithRelations[];
}

function getAllJobs(folders: FolderWithRelations[]): JobWithPhotos[] {
  const jobs: JobWithPhotos[] = [];

  function collect(folder: FolderWithRelations) {
    jobs.push(...folder.jobs);
    folder.children.forEach(collect);
  }

  folders.forEach(collect);
  return jobs;
}

function getLastRValue(jobs: JobWithPhotos[]): number | null {
  // Get the most recently updated job with an rValue
  const jobsWithRValue = jobs
    .filter((j) => j.rValue !== null)
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

  return jobsWithRValue[0]?.rValue ?? null;
}

export default async function JobsPage() {
  const folders = await getFoldersWithJobs();
  const jobs = getAllJobs(folders);
  const lastRValue = getLastRValue(jobs);

  return (
    <JobsPageClient
      folders={folders}
      jobs={jobs}
      lastRValue={lastRValue}
    />
  );
}

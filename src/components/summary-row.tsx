import type { FilterType, JobWithPhotos } from "@/lib/types";

type SummaryRowProps = {
  jobs: JobWithPhotos[];
  filter: FilterType;
  onFilterChange: (filter: FilterType) => void;
};

export function SummaryRow({ jobs, filter, onFilterChange }: SummaryRowProps) {
  const totalJobs = jobs.length;
  const waitingJobs = jobs.filter((j) => j.status === "WAITING").length;
  const readyJobs = jobs.filter((j) => j.status === "READY").length;
  const inProgressJobs = jobs.filter((j) => j.status === "IN_PROGRESS").length;
  const completeJobs = jobs.filter((j) => j.status === "COMPLETE").length;
  const flaggedJobs = jobs.filter((j) => j.flag).length;

  const metrics = [
    { key: "all" as FilterType, label: "All", value: totalJobs },
    { key: "waiting" as FilterType, label: "Waiting", value: waitingJobs },
    { key: "ready" as FilterType, label: "Ready", value: readyJobs },
    { key: "in_progress" as FilterType, label: "In progress", value: inProgressJobs },
    { key: "complete" as FilterType, label: "Complete", value: completeJobs },
    { key: "flagged" as FilterType, label: "Flagged", value: flaggedJobs },
  ];

  return (
    <div className="border border-line rounded-2xl mb-6 overflow-hidden">
      <div className="grid grid-cols-3 md:grid-cols-6 divide-x divide-line">
        {metrics.map((metric, index) => {
          const isActive = filter === metric.key;
          return (
            <button
              key={metric.key}
              type="button"
              onClick={() => onFilterChange(metric.key)}
              className={`p-4 text-center transition-colors cursor-pointer ${
                index >= 3 ? "border-t border-line md:border-t-0" : ""
              } ${isActive ? "bg-ink text-white" : "hover:bg-surface"}`}
            >
              <div className={`text-2xl font-semibold tabular-nums ${isActive ? "text-white" : "text-ink"}`}>
                {metric.value || "—"}
              </div>
              <div className={`text-xs mt-1 ${isActive ? "text-white/70" : "text-muted"}`}>
                {metric.label}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

import useStore from "../store/useStore";
import {
  HiOutlineServer,
  HiOutlineCloud,
  HiOutlineOfficeBuilding,
  HiOutlineDocumentText,
  HiOutlinePlay,
  HiOutlineRefresh,
} from "react-icons/hi";

const iconMap = {
  server: HiOutlineServer,
  cloud: HiOutlineCloud,
  office: HiOutlineOfficeBuilding,
  document: HiOutlineDocumentText,
};

const statusStyles = {
  pending: "bg-gray-50 text-gray-500 border-gray-200",
  running: "bg-blue-50 text-blue-600 border-blue-200",
  completed: "bg-green-50 text-green-600 border-green-200",
  failed: "bg-red-50 text-red-600 border-red-200",
};

const progressColors = {
  pending: "bg-gray-300",
  running: "bg-[var(--theme-primary)]",
  completed: "bg-green-500",
  failed: "bg-red-500",
};

export default function Migration() {
  const migrations = useStore((s) => s.migrations);
  const startMigration = useStore((s) => s.startMigration);
  const retryMigration = useStore((s) => s.retryMigration);

  const completedCount = migrations.filter((m) => m.status === "completed").length;
  const runningCount = migrations.filter((m) => m.status === "running").length;

  return (
    <div>
      <div className="flex items-center gap-3 mb-5">
        <div className="flex items-center gap-2 px-3 py-1.5 bg-white rounded-md border border-[#E5E7EB]">
          <span className="text-[12px] text-gray-500">Completed: <span className="font-semibold text-green-600">{completedCount}/{migrations.length}</span></span>
        </div>
        {runningCount > 0 && (
          <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 rounded-md border border-blue-200">
            <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
            <span className="text-[12px] text-blue-600 font-medium">{runningCount} running</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {migrations.map((migration) => {
          const Icon = iconMap[migration.icon] || HiOutlineServer;
          return (
            <div key={migration.id} className="bg-white rounded-lg border border-[#E5E7EB] p-4 hover:shadow-sm transition-shadow">
              <div className="flex items-start gap-3">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${migration.color}`}>
                  <Icon className="text-lg" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-[13px] font-semibold text-[#1F2937]">{migration.title}</h3>
                      <p className="text-[11px] text-gray-400 mt-0.5">{migration.description}</p>
                    </div>
                    <span className={`inline-flex px-2 py-0.5 rounded-md text-[10px] font-medium capitalize border shrink-0 ${statusStyles[migration.status]}`}>
                      {migration.status}
                    </span>
                  </div>

                  <div className="mt-3">
                    <div className="flex items-center justify-between text-[11px] text-gray-400 mb-1">
                      <span>Progress</span>
                      <span className="font-medium">{migration.progress}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${progressColors[migration.status]}`}
                        style={{ width: `${migration.progress}%` }}
                      />
                    </div>
                  </div>

                  <div className="mt-3 flex items-center gap-2">
                    {migration.status === "pending" && (
                      <button onClick={() => startMigration(migration.id)} className="flex items-center gap-1 px-3 py-1.5 bg-[var(--theme-primary)] text-white rounded-md text-[11px] font-medium hover:bg-[var(--theme-hover)] transition-colors">
                        <HiOutlinePlay className="text-xs" /> Start
                      </button>
                    )}
                    {migration.status === "failed" && (
                      <button onClick={() => retryMigration(migration.id)} className="flex items-center gap-1 px-3 py-1.5 bg-amber-500 text-white rounded-md text-[11px] font-medium hover:bg-amber-600 transition-colors">
                        <HiOutlineRefresh className="text-xs" /> Retry
                      </button>
                    )}
                    {migration.status === "running" && (
                      <span className="flex items-center gap-1.5 text-[11px] text-blue-600">
                        <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse" />
                        In Progress...
                      </span>
                    )}
                    {migration.status === "completed" && (
                      <span className="text-[11px] text-green-600 font-medium">Complete</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

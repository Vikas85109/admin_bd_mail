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
  pending: "bg-gray-100 text-gray-600",
  running: "bg-blue-100 text-blue-700",
  completed: "bg-green-100 text-green-700",
  failed: "bg-red-100 text-red-700",
};

const progressColors = {
  pending: "bg-gray-300",
  running: "bg-blue-500",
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
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[#374151]">Data Migration</h1>
            <p className="text-sm text-gray-500 mt-1">Migrate emails and data from other platforms</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-xs text-gray-400">Completed</p>
              <p className="text-lg font-bold text-green-600">{completedCount}/{migrations.length}</p>
            </div>
            {runningCount > 0 && (
              <div className="text-right">
                <p className="text-xs text-gray-400">Running</p>
                <p className="text-lg font-bold text-blue-600">{runningCount}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {migrations.map((migration) => {
          const Icon = iconMap[migration.icon] || HiOutlineServer;
          return (
            <div key={migration.id} className="bg-white rounded-xl border border-[#E5E7EB] p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start gap-4">
                <div className={`p-3 rounded-lg ${migration.color}`}>
                  <Icon className="text-xl" />
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-sm font-semibold text-[#374151]">{migration.title}</h3>
                      <p className="text-xs text-gray-400 mt-1">{migration.description}</p>
                    </div>
                    <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${statusStyles[migration.status]}`}>
                      {migration.status}
                    </span>
                  </div>

                  <div className="mt-4">
                    <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                      <span>Progress</span>
                      <span>{migration.progress}%</span>
                    </div>
                    <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${progressColors[migration.status]}`}
                        style={{ width: `${migration.progress}%` }}
                      />
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-2">
                    {migration.status === "pending" && (
                      <button onClick={() => startMigration(migration.id)} className="flex items-center gap-1.5 px-3 py-1.5 bg-[#2563EB] text-white rounded-lg text-xs font-medium hover:bg-blue-700 transition-colors">
                        <HiOutlinePlay /> Start Migration
                      </button>
                    )}
                    {migration.status === "failed" && (
                      <button onClick={() => retryMigration(migration.id)} className="flex items-center gap-1.5 px-3 py-1.5 bg-orange-500 text-white rounded-lg text-xs font-medium hover:bg-orange-600 transition-colors">
                        <HiOutlineRefresh /> Retry
                      </button>
                    )}
                    {migration.status === "running" && (
                      <span className="flex items-center gap-1.5 text-xs text-blue-600">
                        <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
                        In Progress...
                      </span>
                    )}
                    {migration.status === "completed" && (
                      <span className="text-xs text-green-600 font-medium">Migration Complete</span>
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

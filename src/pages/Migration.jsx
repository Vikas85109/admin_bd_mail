import { useState } from "react";
import {
  HiOutlineServer,
  HiOutlineCloud,
  HiOutlineOfficeBuilding,
  HiOutlineDocumentText,
  HiOutlinePlay,
  HiOutlineRefresh,
} from "react-icons/hi";

const migrationOptions = [
  {
    id: 1,
    title: "IMAP Migration",
    description: "Migrate emails from any IMAP-compatible email server",
    icon: HiOutlineServer,
    color: "text-blue-600 bg-blue-100",
    status: "completed",
    progress: 100,
  },
  {
    id: 2,
    title: "Google Workspace Migration",
    description: "Import emails, contacts, and calendar from Google Workspace",
    icon: HiOutlineCloud,
    color: "text-red-600 bg-red-100",
    status: "running",
    progress: 67,
  },
  {
    id: 3,
    title: "Microsoft 365 Migration",
    description: "Migrate from Microsoft 365 / Exchange Online",
    icon: HiOutlineOfficeBuilding,
    color: "text-purple-600 bg-purple-100",
    status: "pending",
    progress: 0,
  },
  {
    id: 4,
    title: "CSV Import",
    description: "Bulk import users and contacts from CSV files",
    icon: HiOutlineDocumentText,
    color: "text-green-600 bg-green-100",
    status: "failed",
    progress: 45,
  },
];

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
  const [migrations, setMigrations] = useState(migrationOptions);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#374151]">Data Migration</h1>
        <p className="text-sm text-gray-500 mt-1">Migrate emails and data from other platforms</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {migrations.map((migration) => (
          <div
            key={migration.id}
            className="bg-white rounded-xl border border-[#E5E7EB] p-5 hover:shadow-md transition-shadow"
          >
            <div className="flex items-start gap-4">
              <div className={`p-3 rounded-lg ${migration.color}`}>
                <migration.icon className="text-xl" />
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
                    <button className="flex items-center gap-1.5 px-3 py-1.5 bg-[#2563EB] text-white rounded-lg text-xs font-medium hover:bg-blue-700 transition-colors">
                      <HiOutlinePlay /> Start Migration
                    </button>
                  )}
                  {migration.status === "failed" && (
                    <button className="flex items-center gap-1.5 px-3 py-1.5 bg-orange-500 text-white rounded-lg text-xs font-medium hover:bg-orange-600 transition-colors">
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
        ))}
      </div>
    </div>
  );
}

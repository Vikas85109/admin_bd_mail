import { create } from "zustand";
import { users as initialUsers } from "../mock/users";
import { domains as initialDomains } from "../mock/domains";
import { groups as initialGroups } from "../mock/groups";
import { logs as initialLogs, recentLogins as initialRecentLogins } from "../mock/logs";

// Helper: extract domain from email
const getDomainFromEmail = (email) => email.split("@")[1] || "";

// Helper: generate initials
const getAvatar = (name) =>
  name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

// Helper: format current datetime
const now = () => {
  const d = new Date();
  const h = d.getHours();
  const m = d.getMinutes().toString().padStart(2, "0");
  const ampm = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 || 12;
  return `Today ${h12}:${m} ${ampm}`;
};

// Add memberIds to initial groups (assign some initial users)
const groupsWithMembers = initialGroups.map((g, i) => ({
  ...g,
  memberIds: initialUsers.slice(i * 2, i * 2 + Math.min(g.membersCount, 4)).map((u) => u.id),
}));

// Initial mail settings
const initialMailSettings = [
  { id: "storage_limit", category: "Storage", label: "Mailbox Storage Limit", description: "Set maximum storage per user mailbox", value: "5 GB", type: "text" },
  { id: "retention", category: "Storage", label: "Email Retention Policy", description: "Auto-delete emails older than specified period", value: "365 days", type: "text" },
  { id: "attachment_limit", category: "Storage", label: "Attachment Size Limit", description: "Maximum attachment size for outgoing emails", value: "25 MB", type: "text" },
  { id: "imap", category: "Protocols", label: "IMAP Access", description: "Allow users to access emails via IMAP clients", enabled: true, type: "toggle" },
  { id: "pop", category: "Protocols", label: "POP Access", description: "Allow users to access emails via POP3 clients", enabled: false, type: "toggle" },
  { id: "smtp", category: "Protocols", label: "SMTP Relay", description: "Enable SMTP relay for sending emails from external apps", enabled: true, type: "toggle" },
  { id: "forwarding", category: "Features", label: "Email Forwarding", description: "Allow users to set up email forwarding rules", enabled: true, type: "toggle" },
  { id: "autoreply", category: "Features", label: "Auto-Reply", description: "Allow users to set vacation auto-replies", enabled: true, type: "toggle" },
  { id: "aliases", category: "Features", label: "Email Aliases", description: "Allow users to create email aliases", enabled: false, type: "toggle" },
];

// Initial security features
const initialSecurityFeatures = [
  { id: "2fa", title: "Two Factor Authentication", description: "Require 2FA for all user accounts to enhance login security", enabled: true, icon: "shield" },
  { id: "login_alerts", title: "Login Alerts", description: "Send email notifications for suspicious login attempts", enabled: true, icon: "bell" },
  { id: "password_policy", title: "Password Policy", description: "Enforce strong password requirements (min 12 chars, special chars, numbers)", enabled: true, icon: "lock" },
  { id: "blocked_ips", title: "Blocked IPs", description: "Automatically block IPs with multiple failed login attempts", enabled: false, icon: "ban" },
  { id: "allowed_ips", title: "Allowed IP List", description: "Restrict admin access to specific IP addresses only", enabled: false, icon: "check" },
  { id: "suspicious_detection", title: "Suspicious Login Detection", description: "AI-powered detection for unusual login patterns and locations", enabled: true, icon: "exclamation" },
];

// Initial servers (cPanel)
const initialServers = [
  { id: 1, nickname: "cpanel1", username: "gkipvbry", hostDomain: "https://kindle.herosite.pro:2083", token: "" },
  { id: 2, nickname: "cpanel2", username: "usjivzmg", hostDomain: "https://nexus.herosite.pro:2083", token: "" },
];

// Initial migrations
const initialMigrations = [
  { id: 1, title: "IMAP Migration", description: "Migrate emails from any IMAP-compatible email server", icon: "server", color: "text-blue-600 bg-blue-100", status: "completed", progress: 100 },
  { id: 2, title: "Google Workspace Migration", description: "Import emails, contacts, and calendar from Google Workspace", icon: "cloud", color: "text-red-600 bg-red-100", status: "running", progress: 67 },
  { id: 3, title: "Microsoft 365 Migration", description: "Migrate from Microsoft 365 / Exchange Online", icon: "office", color: "text-purple-600 bg-purple-100", status: "pending", progress: 0 },
  { id: 4, title: "CSV Import", description: "Bulk import users and contacts from CSV files", icon: "document", color: "text-green-600 bg-green-100", status: "failed", progress: 45 },
];

const useStore = create((set, get) => ({
  // ─── SIDEBAR ─────────────────────────────────────
  sidebarCollapsed: false,
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),

  // ─── THEME ────────────────────────────────────────
  themeColor: localStorage.getItem("themeColor") || "gold",
  sidebarMode: localStorage.getItem("sidebarMode") || "light",

  setThemeColor: (color) => {
    localStorage.setItem("themeColor", color);
    set({ themeColor: color });
  },
  setSidebarMode: (mode) => {
    localStorage.setItem("sidebarMode", mode);
    set({ sidebarMode: mode });
  },

  // ─── USERS ───────────────────────────────────────
  users: initialUsers,

  addUser: (userData) => {
    const { users, domains } = get();
    const domain = getDomainFromEmail(userData.email);
    const domainExists = domains.some((d) => d.name === domain);
    if (!domainExists) return false;

    const newUser = {
      ...userData,
      id: Date.now(),
      avatar: getAvatar(userData.name),
      lastLogin: "Never",
      status: userData.status || "active",
      role: userData.role || "user",
    };
    set({ users: [...users, newUser] });
    get().addLog("Created User", "Users", `Added user ${newUser.name} (${newUser.email})`);
    return true;
  },

  updateUser: (id, updates) => {
    set((s) => ({
      users: s.users.map((u) => (u.id === id ? { ...u, ...updates } : u)),
    }));
    get().addLog("Updated User", "Users", `Updated user ID ${id}`);
  },

  deleteUser: (id) => {
    const user = get().users.find((u) => u.id === id);
    if (!user) return;
    set((s) => ({
      users: s.users.filter((u) => u.id !== id),
      groups: s.groups.map((g) => ({
        ...g,
        memberIds: g.memberIds.filter((mid) => mid !== id),
      })),
    }));
    get().addLog("Deleted User", "Users", `Deleted user ${user.name}`);
  },

  bulkDeleteUsers: (ids) => {
    const idSet = new Set(ids);
    set((s) => ({
      users: s.users.filter((u) => !idSet.has(u.id)),
      groups: s.groups.map((g) => ({
        ...g,
        memberIds: g.memberIds.filter((mid) => !idSet.has(mid)),
      })),
    }));
    get().addLog("Bulk Deleted Users", "Users", `Deleted ${ids.length} users`);
  },

  blockUser: (id) => {
    set((s) => ({
      users: s.users.map((u) => (u.id === id ? { ...u, status: "blocked" } : u)),
    }));
    const user = get().users.find((u) => u.id === id);
    get().addLog("Blocked User", "Users", `Blocked user ${user?.name}`);
  },

  activateUser: (id) => {
    set((s) => ({
      users: s.users.map((u) => (u.id === id ? { ...u, status: "active" } : u)),
    }));
    const user = get().users.find((u) => u.id === id);
    get().addLog("Activated User", "Users", `Activated user ${user?.name}`);
  },

  // ─── DOMAINS ─────────────────────────────────────
  domains: initialDomains,

  addDomain: (name) => {
    const exists = get().domains.some((d) => d.name === name);
    if (exists) return false;
    set((s) => ({
      domains: [
        ...s.domains,
        {
          id: Date.now(),
          name,
          status: "pending",
          mxRecord: "not_configured",
          createdDate: new Date().toISOString().split("T")[0],
        },
      ],
    }));
    get().addLog("Added Domain", "Domains", `Added domain ${name}`);
    return true;
  },

  verifyDomain: (id) => {
    set((s) => ({
      domains: s.domains.map((d) =>
        d.id === id ? { ...d, status: "verified", mxRecord: "configured" } : d
      ),
    }));
    const domain = get().domains.find((d) => d.id === id);
    get().addLog("Verified Domain", "Domains", `Verified domain ${domain?.name}`);
  },

  deleteDomain: (id) => {
    const domain = get().domains.find((d) => d.id === id);
    if (!domain) return;
    const usersOnDomain = get().users.filter((u) => getDomainFromEmail(u.email) === domain.name);
    if (usersOnDomain.length > 0) return false;
    set((s) => ({ domains: s.domains.filter((d) => d.id !== id) }));
    get().addLog("Deleted Domain", "Domains", `Deleted domain ${domain.name}`);
    return true;
  },

  // ─── GROUPS ──────────────────────────────────────
  groups: groupsWithMembers,

  addGroup: (name, email) => {
    set((s) => ({
      groups: [
        ...s.groups,
        {
          id: Date.now(),
          name,
          email: email || `${name.toLowerCase().replace(/\s+/g, "")}@company.com`,
          memberIds: [],
          createdDate: new Date().toISOString().split("T")[0],
        },
      ],
    }));
    get().addLog("Created Group", "Groups", `Created group ${name}`);
  },

  deleteGroup: (id) => {
    const group = get().groups.find((g) => g.id === id);
    set((s) => ({ groups: s.groups.filter((g) => g.id !== id) }));
    get().addLog("Deleted Group", "Groups", `Deleted group ${group?.name}`);
  },

  addMemberToGroup: (groupId, userId) => {
    set((s) => ({
      groups: s.groups.map((g) =>
        g.id === groupId && !g.memberIds.includes(userId)
          ? { ...g, memberIds: [...g.memberIds, userId] }
          : g
      ),
    }));
    const user = get().users.find((u) => u.id === userId);
    const group = get().groups.find((g) => g.id === groupId);
    get().addLog("Added Member", "Groups", `Added ${user?.name} to ${group?.name}`);
  },

  removeMemberFromGroup: (groupId, userId) => {
    set((s) => ({
      groups: s.groups.map((g) =>
        g.id === groupId
          ? { ...g, memberIds: g.memberIds.filter((mid) => mid !== userId) }
          : g
      ),
    }));
    const user = get().users.find((u) => u.id === userId);
    const group = get().groups.find((g) => g.id === groupId);
    get().addLog("Removed Member", "Groups", `Removed ${user?.name} from ${group?.name}`);
  },

  // ─── LOGS ────────────────────────────────────────
  logs: initialLogs,

  addLog: (action, module, detail) => {
    set((s) => ({
      logs: [
        {
          id: Date.now(),
          admin: "Admin User",
          action,
          module,
          ip: "192.168.1.1",
          datetime: now(),
          detail,
        },
        ...s.logs,
      ],
    }));
  },

  // ─── RECENT LOGINS ──────────────────────────────
  recentLogins: initialRecentLogins,

  // ─── MAIL SETTINGS ──────────────────────────────
  mailSettings: initialMailSettings,

  toggleMailSetting: (id) => {
    set((s) => ({
      mailSettings: s.mailSettings.map((ms) =>
        ms.id === id ? { ...ms, enabled: !ms.enabled } : ms
      ),
    }));
    const setting = get().mailSettings.find((ms) => ms.id === id);
    get().addLog(
      `${setting?.enabled ? "Enabled" : "Disabled"} ${setting?.label}`,
      "Settings",
      `Toggled ${setting?.label}`
    );
  },

  updateMailSettingValue: (id, value) => {
    set((s) => ({
      mailSettings: s.mailSettings.map((ms) =>
        ms.id === id ? { ...ms, value } : ms
      ),
    }));
    const setting = get().mailSettings.find((ms) => ms.id === id);
    get().addLog(`Updated ${setting?.label}`, "Settings", `Set ${setting?.label} to ${value}`);
  },

  // ─── SECURITY ────────────────────────────────────
  securityFeatures: initialSecurityFeatures,

  toggleSecurityFeature: (id) => {
    set((s) => ({
      securityFeatures: s.securityFeatures.map((f) =>
        f.id === id ? { ...f, enabled: !f.enabled } : f
      ),
    }));
    const feature = get().securityFeatures.find((f) => f.id === id);
    get().addLog(
      `${feature?.enabled ? "Enabled" : "Disabled"} ${feature?.title}`,
      "Security",
      `Toggled ${feature?.title}`
    );
  },

  // ─── SERVERS ───────────────────────────────────────
  servers: initialServers,

  addServer: (serverData) => {
    const newServer = {
      ...serverData,
      id: Date.now(),
    };
    set((s) => ({ servers: [...s.servers, newServer] }));
    get().addLog("Added Server", "Servers", `Added server ${newServer.nickname}`);
  },

  updateServer: (id, updates) => {
    set((s) => ({
      servers: s.servers.map((sv) => (sv.id === id ? { ...sv, ...updates } : sv)),
    }));
    get().addLog("Updated Server", "Servers", `Updated server ID ${id}`);
  },

  deleteServer: (id) => {
    const server = get().servers.find((sv) => sv.id === id);
    set((s) => ({ servers: s.servers.filter((sv) => sv.id !== id) }));
    get().addLog("Deleted Server", "Servers", `Deleted server ${server?.nickname}`);
  },

  // ─── MIGRATIONS ──────────────────────────────────
  migrations: initialMigrations,

  startMigration: (id) => {
    set((s) => ({
      migrations: s.migrations.map((m) =>
        m.id === id ? { ...m, status: "running", progress: 0 } : m
      ),
    }));
    get().addLog("Started Migration", "Migration", `Started migration ID ${id}`);

    const interval = setInterval(() => {
      const { migrations } = get();
      const migration = migrations.find((m) => m.id === id);
      if (!migration || migration.status !== "running") {
        clearInterval(interval);
        return;
      }
      const newProgress = Math.min(migration.progress + Math.floor(Math.random() * 8) + 3, 100);
      set((s) => ({
        migrations: s.migrations.map((m) =>
          m.id === id
            ? { ...m, progress: newProgress, status: newProgress >= 100 ? "completed" : "running" }
            : m
        ),
      }));
      if (newProgress >= 100) {
        clearInterval(interval);
        get().addLog("Completed Migration", "Migration", `Migration ID ${id} completed`);
      }
    }, 800);
  },

  retryMigration: (id) => {
    get().startMigration(id);
  },
}));

// ─── STANDALONE HELPER FUNCTIONS (not in store, no infinite loop) ───

export function computeStats(users, domains, securityFeatures, logs) {
  const totalUsers = users.length;
  const activeUsers = users.filter((u) => u.status === "active").length;
  const totalDomains = domains.length;
  const verifiedDomains = domains.filter((d) => d.status === "verified").length;
  const blockedUsers = users.filter((u) => u.status === "blocked").length;
  const securityAlerts = securityFeatures.filter((f) => !f.enabled).length;
  const totalEmails = 1247 + logs.filter((l) => l.module === "Users").length * 23;
  const storageGB = (totalUsers * 0.082).toFixed(1);

  return { totalUsers, activeUsers, totalDomains, verifiedDomains, blockedUsers, securityAlerts, totalEmails, storageGB };
}

export function getDomainUserCount(users, domainName) {
  return users.filter((u) => getDomainFromEmail(u.email) === domainName).length;
}

export function getStorageByDomain(users, domains) {
  return domains
    .filter((d) => d.status === "verified")
    .map((d) => {
      const count = users.filter((u) => getDomainFromEmail(u.email) === d.name).length;
      return { name: d.name, value: count * 82 };
    })
    .filter((d) => d.value > 0);
}

export function globalSearch(users, domains, groups, logs, query) {
  if (!query || query.length < 2) return { users: [], domains: [], groups: [], logs: [] };
  const q = query.toLowerCase();
  return {
    users: users.filter((u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)).slice(0, 5),
    domains: domains.filter((d) => d.name.toLowerCase().includes(q)).slice(0, 3),
    groups: groups.filter((g) => g.name.toLowerCase().includes(q)).slice(0, 3),
    logs: logs.filter((l) => l.action.toLowerCase().includes(q) || l.admin.toLowerCase().includes(q)).slice(0, 3),
  };
}

export default useStore;

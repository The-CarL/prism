import type { PrismSession } from "./session";
import { hasRole } from "./session";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

export interface WorkbenchQuota {
  bypassed: boolean;
  limit: number | null;
  remaining: number | null;
  resetAt: string | null;
  used: number;
}

export interface WorkbenchQuotaResult {
  allowed: boolean;
  quota: WorkbenchQuota;
}

interface QuotaRecord {
  userId: string;
  timestamps: string[];
}

const QUOTA_DIR = join(process.cwd(), ".prism-data", "quotas");
const WINDOW_MS = 24 * 60 * 60 * 1000;
const DEFAULT_DAILY_RUN_LIMIT = 3;

export async function getWorkbenchQuota(session: PrismSession): Promise<WorkbenchQuota> {
  if (hasRole(session, "admin")) {
    return {
      bypassed: true,
      limit: null,
      remaining: null,
      resetAt: null,
      used: 0
    };
  }

  const record = await readQuotaRecord(session.userId);
  const timestamps = pruneTimestamps(record.timestamps);
  const limit = readDailyRunLimit();

  return {
    bypassed: false,
    limit,
    remaining: Math.max(limit - timestamps.length, 0),
    resetAt: nextResetAt(timestamps),
    used: timestamps.length
  };
}

export async function consumeWorkbenchQuota(session: PrismSession): Promise<WorkbenchQuotaResult> {
  if (hasRole(session, "admin")) {
    return {
      allowed: true,
      quota: await getWorkbenchQuota(session)
    };
  }

  const record = await readQuotaRecord(session.userId);
  const timestamps = pruneTimestamps(record.timestamps);
  const limit = readDailyRunLimit();

  if (timestamps.length >= limit) {
    return {
      allowed: false,
      quota: {
        bypassed: false,
        limit,
        remaining: 0,
        resetAt: nextResetAt(timestamps),
        used: timestamps.length
      }
    };
  }

  const nextRecord: QuotaRecord = {
    userId: session.userId,
    timestamps: [...timestamps, new Date().toISOString()]
  };
  await writeQuotaRecord(nextRecord);

  return {
    allowed: true,
    quota: {
      bypassed: false,
      limit,
      remaining: Math.max(limit - nextRecord.timestamps.length, 0),
      resetAt: nextResetAt(nextRecord.timestamps),
      used: nextRecord.timestamps.length
    }
  };
}

async function readQuotaRecord(userId: string): Promise<QuotaRecord> {
  if (!isSafeUserId(userId)) {
    throw new Error("Unsafe quota user id.");
  }

  try {
    const raw = await readFile(quotaPath(userId), "utf8");
    return JSON.parse(raw) as QuotaRecord;
  } catch {
    return {
      userId,
      timestamps: []
    };
  }
}

async function writeQuotaRecord(record: QuotaRecord): Promise<void> {
  await mkdir(QUOTA_DIR, { recursive: true });
  await writeFile(quotaPath(record.userId), `${JSON.stringify(record, null, 2)}\n`, "utf8");
}

function pruneTimestamps(timestamps: string[]): string[] {
  const cutoff = Date.now() - WINDOW_MS;
  return timestamps.filter((timestamp) => Date.parse(timestamp) > cutoff);
}

function nextResetAt(timestamps: string[]): string | null {
  if (timestamps.length === 0) return null;

  const oldest = timestamps.reduce((left, right) => (Date.parse(left) < Date.parse(right) ? left : right));
  return new Date(Date.parse(oldest) + WINDOW_MS).toISOString();
}

function quotaPath(userId: string): string {
  return join(QUOTA_DIR, `${userId}.json`);
}

function isSafeUserId(userId: string): boolean {
  return /^[a-z0-9-]+$/.test(userId);
}

function readDailyRunLimit(): number {
  const configured = Number(process.env.PRISM_LOCAL_DAILY_RUN_LIMIT);
  if (Number.isFinite(configured) && configured > 0) {
    return Math.min(Math.floor(configured), 100);
  }

  return DEFAULT_DAILY_RUN_LIMIT;
}

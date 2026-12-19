import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const LOGS_DIR = path.resolve(__dirname, '../logs');
const AUDIT_LOG_FILE = path.join(LOGS_DIR, 'audit.log');

export async function logAudit({
  actorId = null,
  actorRole = 'system',
  action,
  entityType,
  entityId = null,
  beforeValue = null,
  afterValue = null,
  reason = '',
}) {
  try {
    await fs.mkdir(LOGS_DIR, { recursive: true });
    const entry = {
      _id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      actorId,
      actorRole,
      action,
      entityType,
      entityId,
      beforeValue,
      afterValue,
      reason,
      timestamp: new Date().toISOString(),
    };
    await fs.appendFile(AUDIT_LOG_FILE, `${JSON.stringify(entry)}\n`, 'utf8');
  } catch (error) {
    console.error('AuditLog file write failed:', error.message);
  }
}

export { AUDIT_LOG_FILE };

use rusqlite::{Connection, OptionalExtension, params};
use serde::{Deserialize, Serialize};
use std::{
    path::Path,
    sync::{Arc, Mutex},
    time::{Duration, SystemTime, UNIX_EPOCH},
};
use thiserror::Error;

#[derive(Clone, Copy, Debug, Deserialize, Serialize, PartialEq)]
#[serde(rename_all = "snake_case")]
pub enum Status {
    InProgress,
    Explored,
}

#[derive(Clone, Debug, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct SaveProgress {
    pub expected_revision: u64,
    pub lesson_version: u32,
    pub checkpoint_version: u32,
    pub state: serde_json::Value,
    pub status: Status,
    pub location: String,
    pub notes: String,
}

#[derive(Clone, Debug, Deserialize, Serialize)]
pub struct Progress {
    pub lesson_id: String,
    pub revision: u64,
    pub lesson_version: u32,
    pub checkpoint_version: u32,
    pub state: serde_json::Value,
    pub status: Status,
    pub location: String,
    pub notes: String,
    pub updated_at: u64,
}
#[derive(Clone, Debug, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct Revision {
    pub id: i64,
    pub record: Progress,
    pub reason: String,
}
#[derive(Clone, Debug, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
pub struct Backup {
    pub schema_version: u32,
    pub created_at: u64,
    pub records: Vec<Progress>,
    pub history: Vec<Revision>,
}
#[derive(Clone, Debug, Default, Serialize)]
pub struct RestoreReport {
    pub restored: usize,
    pub skipped: usize,
}

#[derive(Debug, Error)]
pub enum StoreError {
    #[error("This lesson was updated elsewhere. Reload its saved checkpoint before saving again.")]
    Conflict,
    #[error("{0}")]
    Invalid(String),
    #[error("Local progress storage is unavailable")]
    Storage(#[from] rusqlite::Error),
    #[error("Local progress storage lock failed")]
    Lock,
}

#[derive(Clone)]
pub struct ProgressStore(Arc<Mutex<Connection>>);

impl ProgressStore {
    pub fn open(path: &Path) -> Result<Self, StoreError> {
        Self::initialize(Connection::open(path)?)
    }

    pub fn memory() -> Result<Self, StoreError> {
        Self::initialize(Connection::open_in_memory()?)
    }

    fn initialize(connection: Connection) -> Result<Self, StoreError> {
        connection.busy_timeout(Duration::from_secs(5))?;
        connection.pragma_update(None, "journal_mode", "WAL")?;
        let version: i32 = connection.pragma_query_value(None, "user_version", |row| row.get(0))?;
        if version > 2 {
            return Err(StoreError::Invalid(
                "Progress database is newer than this version of logos".into(),
            ));
        }
        connection.execute_batch(
            "BEGIN IMMEDIATE;
            CREATE TABLE IF NOT EXISTS progress (
                lesson_id TEXT PRIMARY KEY, revision INTEGER NOT NULL,
                payload TEXT NOT NULL, updated_at INTEGER NOT NULL
            );
            CREATE TABLE IF NOT EXISTS progress_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT, lesson_id TEXT NOT NULL,
                revision INTEGER NOT NULL, payload TEXT NOT NULL, reason TEXT NOT NULL,
                UNIQUE(lesson_id, revision, payload)
            );
            CREATE INDEX IF NOT EXISTS history_lesson ON progress_history(lesson_id,id);
            INSERT OR IGNORE INTO progress_history(lesson_id,revision,payload,reason)
                SELECT lesson_id,revision,payload,'database-upgrade' FROM progress;
            PRAGMA user_version = 2;
            COMMIT;",
        )?;
        Ok(Self(Arc::new(Mutex::new(connection))))
    }

    pub fn get(&self, id: &str) -> Result<Option<Progress>, StoreError> {
        let conn = self.0.lock().map_err(|_| StoreError::Lock)?;
        let raw: Option<String> = conn
            .query_row(
                "SELECT payload FROM progress WHERE lesson_id=?1",
                [id],
                |row| row.get(0),
            )
            .optional()?;
        raw.map(|raw| {
            serde_json::from_str(&raw)
                .map_err(|_| StoreError::Invalid("Saved checkpoint is unreadable".into()))
        })
        .transpose()
    }

    pub fn list(&self) -> Result<Vec<Progress>, StoreError> {
        let conn = self.0.lock().map_err(|_| StoreError::Lock)?;
        let mut query =
            conn.prepare("SELECT payload FROM progress ORDER BY updated_at DESC, lesson_id")?;
        let rows = query.query_map([], |row| row.get::<_, String>(0))?;
        rows.map(|row| {
            serde_json::from_str(&row?)
                .map_err(|_| StoreError::Invalid("Saved checkpoint is unreadable".into()))
        })
        .collect()
    }

    pub fn save(&self, id: &str, draft: SaveProgress) -> Result<Progress, StoreError> {
        if !crate::catalog::valid_id(id) {
            return Err(StoreError::Invalid("Invalid lesson ID".into()));
        }
        if !draft.state.is_object()
            || draft.checkpoint_version == 0
            || draft.lesson_version == 0
            || draft.notes.len() > 20_000
            || draft.location.len() > 200
        {
            return Err(StoreError::Invalid(
                "Invalid checkpoint, notes, or location".into(),
            ));
        }
        if serde_json::to_vec(&draft.state)
            .map_err(|e| StoreError::Invalid(e.to_string()))?
            .len()
            > 65_536
        {
            return Err(StoreError::Invalid("Checkpoint exceeds 64 KiB".into()));
        }
        let mut conn = self.0.lock().map_err(|_| StoreError::Lock)?;
        let transaction =
            conn.transaction_with_behavior(rusqlite::TransactionBehavior::Immediate)?;
        let revision: Option<u64> = transaction
            .query_row(
                "SELECT revision FROM progress WHERE lesson_id=?1",
                [id],
                |row| row.get(0),
            )
            .optional()?;
        if revision.unwrap_or(0) != draft.expected_revision {
            return Err(StoreError::Conflict);
        }
        let revision = draft
            .expected_revision
            .checked_add(1)
            .filter(|v| *v <= i64::MAX as u64)
            .ok_or_else(|| StoreError::Invalid("Invalid revision".into()))?;
        let updated_at = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .map_err(|_| StoreError::Invalid("System clock precedes Unix epoch".into()))?
            .as_millis() as u64;
        let progress = Progress {
            lesson_id: id.into(),
            revision,
            lesson_version: draft.lesson_version,
            checkpoint_version: draft.checkpoint_version,
            state: draft.state,
            status: draft.status,
            location: draft.location,
            notes: draft.notes,
            updated_at,
        };
        let payload =
            serde_json::to_string(&progress).map_err(|e| StoreError::Invalid(e.to_string()))?;
        transaction.execute("INSERT INTO progress (lesson_id,revision,payload,updated_at) VALUES (?1,?2,?3,?4)
            ON CONFLICT(lesson_id) DO UPDATE SET revision=excluded.revision,payload=excluded.payload,updated_at=excluded.updated_at", params![id, revision, payload, updated_at])?;
        transaction.execute("INSERT OR IGNORE INTO progress_history(lesson_id,revision,payload,reason) VALUES (?1,?2,?3,'save')", params![id,revision,payload])?;
        transaction.commit()?;
        Ok(progress)
    }

    pub fn history(&self, id: &str) -> Result<Vec<Revision>, StoreError> {
        let conn = self.0.lock().map_err(|_| StoreError::Lock)?;
        let mut q = conn.prepare("SELECT id,payload,reason FROM progress_history WHERE lesson_id=?1 ORDER BY id DESC LIMIT 100")?;
        let rows = q.query_map([id], |r| {
            Ok((
                r.get::<_, i64>(0)?,
                r.get::<_, String>(1)?,
                r.get::<_, String>(2)?,
            ))
        })?;
        rows.map(|r| {
            let (id, payload, reason) = r?;
            Ok(Revision {
                id,
                record: serde_json::from_str(&payload)
                    .map_err(|_| StoreError::Invalid("Unreadable history entry".into()))?,
                reason,
            })
        })
        .collect()
    }
    pub fn backup(&self) -> Result<Backup, StoreError> {
        let mut conn = self.0.lock().map_err(|_| StoreError::Lock)?;
        let tx = conn.transaction()?;
        let records = {
            let mut q = tx.prepare("SELECT payload FROM progress ORDER BY lesson_id")?;
            let rows = q.query_map([], |r| r.get::<_, String>(0))?;
            rows.map(|r| {
                serde_json::from_str(&r?)
                    .map_err(|_| StoreError::Invalid("Unreadable record".into()))
            })
            .collect::<Result<Vec<_>, _>>()?
        };
        let history = {
            let mut q = tx.prepare("SELECT id,payload,reason FROM progress_history ORDER BY id")?;
            let rows = q.query_map([], |r| {
                Ok((
                    r.get::<_, i64>(0)?,
                    r.get::<_, String>(1)?,
                    r.get::<_, String>(2)?,
                ))
            })?;
            rows.map(|r| {
                let (id, payload, reason) = r?;
                Ok(Revision {
                    id,
                    record: serde_json::from_str(&payload)
                        .map_err(|_| StoreError::Invalid("Unreadable history".into()))?,
                    reason,
                })
            })
            .collect::<Result<Vec<_>, StoreError>>()?
        };
        tx.commit()?;
        Ok(Backup {
            schema_version: 1,
            created_at: now()?,
            records,
            history,
        })
    }
    /// Validate the entire backup before opening the write transaction. Existing records are
    /// skipped unless replacement was explicitly requested. Every replacement gets a new revision.
    pub fn restore(
        &self,
        backup: Backup,
        replace: bool,
        dry_run: bool,
    ) -> Result<RestoreReport, StoreError> {
        if backup.schema_version != 1 {
            return Err(StoreError::Invalid("Unsupported backup version".into()));
        }
        let mut ids = std::collections::BTreeSet::new();
        for record in &backup.records {
            validate_record(record)?;
            if !ids.insert(&record.lesson_id) {
                return Err(StoreError::Invalid("Duplicate record in backup".into()));
            }
        }
        for revision in &backup.history {
            validate_record(&revision.record)?;
            if revision.reason.len() > 200 {
                return Err(StoreError::Invalid("Invalid history reason".into()));
            }
        }
        let mut conn = self.0.lock().map_err(|_| StoreError::Lock)?;
        let tx = conn.transaction_with_behavior(rusqlite::TransactionBehavior::Immediate)?;
        let mut report = RestoreReport::default();
        for mut record in backup.records {
            let old: Option<u64> = tx
                .query_row(
                    "SELECT revision FROM progress WHERE lesson_id=?1",
                    [&record.lesson_id],
                    |r| r.get(0),
                )
                .optional()?;
            if old.is_some() && !replace {
                report.skipped += 1;
                continue;
            }
            report.restored += 1;
            if dry_run {
                continue;
            }
            record.revision = old
                .unwrap_or(0)
                .checked_add(1)
                .filter(|v| *v <= i64::MAX as u64)
                .ok_or_else(|| StoreError::Invalid("Revision overflow".into()))?;
            record.updated_at = now()?;
            let payload =
                serde_json::to_string(&record).map_err(|e| StoreError::Invalid(e.to_string()))?;
            tx.execute("INSERT INTO progress(lesson_id,revision,payload,updated_at) VALUES(?1,?2,?3,?4) ON CONFLICT(lesson_id) DO UPDATE SET revision=excluded.revision,payload=excluded.payload,updated_at=excluded.updated_at",params![record.lesson_id,record.revision,payload,record.updated_at])?;
            tx.execute("INSERT OR IGNORE INTO progress_history(lesson_id,revision,payload,reason) VALUES(?1,?2,?3,'backup-restore')",params![record.lesson_id,record.revision,payload])?;
        }
        if !dry_run {
            for revision in backup.history {
                let payload = serde_json::to_string(&revision.record)
                    .map_err(|e| StoreError::Invalid(e.to_string()))?;
                tx.execute("INSERT OR IGNORE INTO progress_history(lesson_id,revision,payload,reason) VALUES(?1,?2,?3,?4)",params![revision.record.lesson_id,revision.record.revision,payload,revision.reason])?;
            }
            tx.commit()?;
        }
        Ok(report)
    }
    pub fn restore_revision(
        &self,
        lesson: &str,
        history_id: i64,
        expected_revision: u64,
    ) -> Result<Progress, StoreError> {
        let record: Progress = {
            let conn = self.0.lock().map_err(|_| StoreError::Lock)?;
            let raw: Option<String> = conn
                .query_row(
                    "SELECT payload FROM progress_history WHERE id=?1 AND lesson_id=?2",
                    params![history_id, lesson],
                    |r| r.get(0),
                )
                .optional()?;
            serde_json::from_str(
                &raw.ok_or_else(|| StoreError::Invalid("History entry not found".into()))?,
            )
            .map_err(|_| StoreError::Invalid("Unreadable history entry".into()))?
        };
        self.save(
            lesson,
            SaveProgress {
                expected_revision,
                lesson_version: record.lesson_version,
                checkpoint_version: record.checkpoint_version,
                state: record.state,
                status: record.status,
                location: record.location,
                notes: record.notes,
            },
        )
    }
}
fn now() -> Result<u64, StoreError> {
    Ok(SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map_err(|_| StoreError::Invalid("System clock precedes Unix epoch".into()))?
        .as_millis() as u64)
}
fn validate_record(p: &Progress) -> Result<(), StoreError> {
    if !crate::catalog::valid_id(&p.lesson_id)
        || p.revision == 0
        || p.revision > i64::MAX as u64
        || p.updated_at > i64::MAX as u64
        || p.lesson_version == 0
        || p.checkpoint_version == 0
        || !p.state.is_object()
        || p.notes.len() > 20_000
        || p.location.len() > 200
        || serde_json::to_vec(&p.state)
            .map_err(|e| StoreError::Invalid(e.to_string()))?
            .len()
            > 65_536
    {
        return Err(StoreError::Invalid("Invalid record in backup".into()));
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    fn draft(revision: u64) -> SaveProgress {
        SaveProgress {
            expected_revision: revision,
            lesson_version: 1,
            checkpoint_version: 1,
            state: serde_json::json!({"part":"square"}),
            status: Status::InProgress,
            location: "A growing square".into(),
            notes: "The corner is still present for finite h.".into(),
        }
    }

    #[test]
    fn revisions_prevent_lost_updates() {
        let store = ProgressStore::memory().unwrap();
        let saved = store.save("derivatives", draft(0)).unwrap();
        assert_eq!(saved.revision, 1);
        assert!(matches!(
            store.save("derivatives", draft(0)),
            Err(StoreError::Conflict)
        ));
        assert_eq!(
            store.get("derivatives").unwrap().unwrap().notes,
            saved.notes
        );
        assert_eq!(store.save("derivatives", draft(1)).unwrap().revision, 2);
    }

    #[test]
    fn checkpoints_survive_reopening() {
        let dir = tempfile::tempdir().unwrap();
        let path = dir.path().join("progress.sqlite3");
        ProgressStore::open(&path)
            .unwrap()
            .save("derivatives", draft(0))
            .unwrap();
        let saved = ProgressStore::open(&path)
            .unwrap()
            .get("derivatives")
            .unwrap()
            .unwrap();
        assert_eq!(saved.state["part"], "square");
        assert_eq!(saved.revision, 1);
    }

    #[test]
    fn invalid_state_cannot_replace_saved_work() {
        let store = ProgressStore::memory().unwrap();
        store.save("derivatives", draft(0)).unwrap();
        let mut invalid = draft(1);
        invalid.state = serde_json::json!([1, 2]);
        assert!(matches!(
            store.save("derivatives", invalid),
            Err(StoreError::Invalid(_))
        ));
        assert_eq!(store.get("derivatives").unwrap().unwrap().revision, 1);
    }
}

-- LifeOS — Migration 003: nested pages (replaces notes)
-- Spec: docs/uiux/pages-editor-design_v0.1.0.md
-- Run in the Supabase SQL Editor AFTER 002_projects_habits_notes.sql.
-- Safe to re-run: the table and policies are created only if missing, and
-- notes are copied only once (pages keep the note's id).
-- The notes table is NOT changed or dropped; it stays as a backup.

CREATE TABLE IF NOT EXISTS pages (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  -- Nesting: deleting a page deletes every page below it.
  parent_id   UUID REFERENCES pages(id) ON DELETE CASCADE,
  title       TEXT NOT NULL DEFAULT '',
  icon        TEXT,
  -- BlockNote document (array of blocks). NULL until a migrated note is first opened.
  content     JSONB,
  -- Plain text/Markdown from migrated notes; the app converts it to blocks on first open.
  content_md  TEXT,
  tags        TEXT[] NOT NULL DEFAULT '{}',
  position    DOUBLE PRECISION NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT pages_not_own_parent CHECK (parent_id IS NULL OR parent_id <> id),
  CONSTRAINT pages_content_is_array CHECK (content IS NULL OR jsonb_typeof(content) = 'array')
);

ALTER TABLE pages ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'pages' AND policyname = 'select_own') THEN
    CREATE POLICY "select_own" ON pages FOR SELECT USING (auth.uid() = user_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'pages' AND policyname = 'insert_own') THEN
    -- A sub-page may only sit under a page the same user owns.
    CREATE POLICY "insert_own" ON pages FOR INSERT WITH CHECK (
      auth.uid() = user_id
      AND (parent_id IS NULL OR EXISTS (SELECT 1 FROM pages p WHERE p.id = parent_id AND p.user_id = auth.uid()))
    );
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'pages' AND policyname = 'update_own') THEN
    CREATE POLICY "update_own" ON pages FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (
      auth.uid() = user_id
      AND (parent_id IS NULL OR EXISTS (SELECT 1 FROM pages p WHERE p.id = parent_id AND p.user_id = auth.uid()))
    );
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'pages' AND policyname = 'delete_own') THEN
    CREATE POLICY "delete_own" ON pages FOR DELETE USING (auth.uid() = user_id);
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_pages_user_id ON pages(user_id);
CREATE INDEX IF NOT EXISTS idx_pages_parent ON pages(user_id, parent_id, position);

-- Copy every note into pages once, as a top-level page with the same id.
INSERT INTO pages (id, user_id, parent_id, title, content, content_md, tags, position, created_at, updated_at)
SELECT n.id, n.user_id, NULL, n.title, NULL, n.content, n.tags,
       ROW_NUMBER() OVER (PARTITION BY n.user_id ORDER BY n.created_at), n.created_at, n.updated_at
FROM notes n
WHERE NOT EXISTS (SELECT 1 FROM pages p WHERE p.id = n.id);

-- LifeOS — Migration 003: nested pages (replaces notes)
-- Spec: docs/uiux/pages-editor-design_v0.1.0.md
-- Run in the Supabase SQL Editor AFTER 002_projects_habits_notes.sql.
-- Safe to re-run: the table, policies and trigger are created only if missing, and
-- each note is copied once ever (recorded in page_note_imports), so a re-run never
-- brings back a page the user deleted.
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

-- Block parent cycles (A inside B inside A). RLS already keeps parents within one user.
CREATE OR REPLACE FUNCTION pages_no_cycle() RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.parent_id IS NOT NULL AND EXISTS (
    WITH RECURSIVE up AS (
      SELECT id, parent_id FROM pages WHERE id = NEW.parent_id
      UNION
      SELECT p.id, p.parent_id FROM pages p JOIN up ON p.id = up.parent_id
    )
    SELECT 1 FROM up WHERE id = NEW.id
  ) THEN
    RAISE EXCEPTION 'A page cannot be moved inside its own sub-page';
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS pages_no_cycle ON pages;
CREATE TRIGGER pages_no_cycle BEFORE INSERT OR UPDATE OF parent_id ON pages
  FOR EACH ROW EXECUTE FUNCTION pages_no_cycle();

-- One-time copy of notes into pages. page_note_imports records each copied note, so a
-- re-run skips it even if the user has since deleted the page. Not exposed to clients.
CREATE TABLE IF NOT EXISTS page_note_imports (
  note_id     UUID PRIMARY KEY,
  imported_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE page_note_imports ENABLE ROW LEVEL SECURITY; -- no policies: server-side only

WITH todo AS (
  SELECT n.* FROM notes n
  WHERE NOT EXISTS (SELECT 1 FROM page_note_imports i WHERE i.note_id = n.id)
), copied AS (
  INSERT INTO pages (id, user_id, parent_id, title, content, content_md, tags, position, created_at, updated_at)
  SELECT t.id, t.user_id, NULL, t.title, NULL, t.content, t.tags,
         ROW_NUMBER() OVER (PARTITION BY t.user_id ORDER BY t.created_at), t.created_at, t.updated_at
  FROM todo t
  ON CONFLICT (id) DO NOTHING
  RETURNING id
)
INSERT INTO page_note_imports (note_id)
SELECT id FROM todo
ON CONFLICT (note_id) DO NOTHING;

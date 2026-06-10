CREATE TYPE memory_type AS ENUM ('text', 'image', 'document', 'event');
CREATE TYPE source_type AS ENUM ('manual', 'api', 'import', 'derived');

CREATE TABLE users (
  id           uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  external_id  text NOT NULL UNIQUE,
  display_name text,
  metadata     jsonb NOT NULL DEFAULT '{}',
  created_at   timestamptz NOT NULL DEFAULT NOW(),
  updated_at   timestamptz NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_external_id ON users (external_id);

CREATE TABLE memories (
  id               uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id          uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type             memory_type NOT NULL DEFAULT 'text',
  content          text NOT NULL,
  embedding        vector(1536),
  embedding_model  text,
  source_type      source_type NOT NULL DEFAULT 'manual',
  source_url       text,
  importance       smallint NOT NULL DEFAULT 5 CHECK (importance BETWEEN 1 AND 10),
  occurred_at      timestamptz NOT NULL DEFAULT NOW(),
  created_at       timestamptz NOT NULL DEFAULT NOW(),
  is_deleted       bool NOT NULL DEFAULT false
);

CREATE INDEX idx_memories_user_time
  ON memories (user_id, occurred_at DESC)
  WHERE is_deleted = false;

CREATE INDEX idx_memories_embedding_model
  ON memories (embedding_model)
  WHERE embedding IS NOT NULL;

CREATE INDEX idx_memories_embedding_hnsw
  ON memories USING hnsw (embedding vector_cosine_ops)
  WITH (m = 16, ef_construction = 64)
  WHERE embedding IS NOT NULL AND is_deleted = false;

CREATE TABLE memory_tags (
  id         uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  memory_id  uuid NOT NULL REFERENCES memories(id) ON DELETE CASCADE,
  name       text NOT NULL CHECK (name = lower(name) AND length(name) <= 64),
  created_at timestamptz NOT NULL DEFAULT NOW(),
  UNIQUE (memory_id, name)
);

CREATE INDEX idx_memory_tags_name ON memory_tags (name);

CREATE TABLE memory_images (
  id           uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  memory_id    uuid NOT NULL REFERENCES memories(id) ON DELETE CASCADE UNIQUE,
  storage_url  text NOT NULL,
  description  text,
  mime_type    text NOT NULL,
  size_bytes   integer,
  width        integer,
  height       integer,
  created_at   timestamptz NOT NULL DEFAULT NOW()
);

CREATE TABLE retrieval_logs (
  id             uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id        uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  query_text     text NOT NULL,
  result_ids     uuid[] NOT NULL DEFAULT '{}',
  result_scores  float[] NOT NULL DEFAULT '{}',
  filters_used   jsonb NOT NULL DEFAULT '{}',
  duration_ms    integer,
  created_at     timestamptz NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_retrieval_logs_user
  ON retrieval_logs (user_id, created_at DESC);

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
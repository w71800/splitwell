export const STATEMENTS = `
CREATE TABLE IF NOT EXISTS users (
  id text PRIMARY KEY,
  email text NOT NULL UNIQUE,
  display_name text NOT NULL,
  password_hash text NOT NULL,
  password_salt text NOT NULL,
  avatar text,
  role text NOT NULL DEFAULT 'user',
  created_at integer NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at integer NOT NULL
);

CREATE TABLE IF NOT EXISTS auth_locks (
  key text PRIMARY KEY,
  failures integer NOT NULL,
  window_started_at integer NOT NULL,
  locked_until integer
);

CREATE TABLE IF NOT EXISTS password_resets (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  code_hash text NOT NULL,
  code_salt text NOT NULL,
  ticket_hash text,
  expires_at integer NOT NULL,
  verified_at integer,
  used_at integer,
  created_at integer NOT NULL
);

CREATE INDEX IF NOT EXISTS password_resets_user_id ON password_resets(user_id);

CREATE TABLE IF NOT EXISTS friendships (
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  friend_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  PRIMARY KEY (user_id, friend_id)
);

CREATE TABLE IF NOT EXISTS groups (
  id text PRIMARY KEY,
  name text NOT NULL,
  avatar text,
  cover text,
  cover_x real NOT NULL DEFAULT 50,
  cover_y real NOT NULL DEFAULT 50,
  created_at integer NOT NULL
);

CREATE TABLE IF NOT EXISTS group_members (
  group_id text NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  PRIMARY KEY (group_id, user_id)
);

CREATE TABLE IF NOT EXISTS records (
  id text PRIMARY KEY,
  title text NOT NULL,
  value real NOT NULL,
  currency text NOT NULL,
  splitor text NOT NULL,
  full_date text NOT NULL,
  group_id text REFERENCES groups(id) ON DELETE SET NULL,
  is_settlement integer NOT NULL DEFAULT 0,
  created_at integer NOT NULL
);

CREATE TABLE IF NOT EXISTS record_participants (
  id text PRIMARY KEY,
  record_id text NOT NULL REFERENCES records(id) ON DELETE CASCADE,
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS record_participants_user_id ON record_participants(user_id);
CREATE INDEX IF NOT EXISTS record_participants_record_id ON record_participants(record_id);

CREATE TABLE IF NOT EXISTS record_tags (
  id text PRIMARY KEY,
  participant_id text NOT NULL REFERENCES record_participants(id) ON DELETE CASCADE,
  tag text NOT NULL
);

CREATE TABLE IF NOT EXISTS record_payers (
  id text PRIMARY KEY,
  record_id text NOT NULL REFERENCES records(id) ON DELETE CASCADE,
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  paid real NOT NULL
);

CREATE TABLE IF NOT EXISTS record_divisions (
  id text PRIMARY KEY,
  record_id text NOT NULL REFERENCES records(id) ON DELETE CASCADE,
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  value real NOT NULL
);

CREATE TABLE IF NOT EXISTS friend_requests (
  id text PRIMARY KEY,
  from_user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  to_user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status text NOT NULL,
  created_at integer NOT NULL,
  responded_at integer
);

CREATE INDEX IF NOT EXISTS friend_requests_to_user ON friend_requests(to_user_id, status);
CREATE INDEX IF NOT EXISTS friend_requests_from_user ON friend_requests(from_user_id, status);

CREATE TABLE IF NOT EXISTS notifications (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type text NOT NULL,
  title text NOT NULL,
  body text NOT NULL,
  actor_id text REFERENCES users(id) ON DELETE SET NULL,
  record_id text REFERENCES records(id) ON DELETE SET NULL,
  friend_request_id text REFERENCES friend_requests(id) ON DELETE SET NULL,
  read_at integer,
  created_at integer NOT NULL
);

CREATE INDEX IF NOT EXISTS notifications_user_created ON notifications(user_id, created_at);

CREATE TABLE IF NOT EXISTS push_subscriptions (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  endpoint text NOT NULL UNIQUE,
  p256dh text NOT NULL,
  auth text NOT NULL,
  user_agent text,
  created_at integer NOT NULL,
  updated_at integer NOT NULL
);

CREATE INDEX IF NOT EXISTS push_subscriptions_user_id ON push_subscriptions(user_id);

CREATE TABLE IF NOT EXISTS dismissed_prompts (
  user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  prompt_id text NOT NULL,
  dismissed_at integer NOT NULL,
  PRIMARY KEY (user_id, prompt_id)
);
`.split(';').map(statement => statement.trim()).filter(Boolean)

export const MIGRATION = `${STATEMENTS.join(';\n')};\n`

-- init.sql
CREATE TABLE IF NOT EXISTS instances (
  id SERIAL PRIMARY KEY,
  name TEXT UNIQUE NOT NULL,
  os_type TEXT NOT NULL,
  cpu INTEGER NOT NULL,
  ram_mb INTEGER NOT NULL,
  storage_mb INTEGER NOT NULL,
  iso_path TEXT,
  uuid TEXT,
  ip_address TEXT,
  status TEXT DEFAULT 'stopped',
  created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE IF NOT EXISTS services (
  id SERIAL PRIMARY KEY,
  vm_id INTEGER REFERENCES instances(id) ON DELETE CASCADE,
  service_name TEXT NOT NULL,
  status TEXT DEFAULT 'not-installed',
  installed_at TIMESTAMP
);

CREATE TABLE IF NOT EXISTS vm_users (
  id SERIAL PRIMARY KEY,
  vm_id INTEGER REFERENCES instances(id) ON DELETE CASCADE,
  username TEXT NOT NULL,
  sudo BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE activity_log (
  id SERIAL PRIMARY KEY,
  vm_name TEXT,
  action TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);


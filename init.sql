-- Skript wird gemountet für usätzliche DBs im Container
-- Volume muss manuel gelöscht werden, sonst wird das init-Skript übersprungen

-- Frachbörse DB
CREATE DATABASE frachtboerse;
CREATE USER frachtboerse WITH ENCRYPTED PASSWORD 'frachtboerse';
ALTER DATABASE frachtboerse OWNER TO frachtboerse;
GRANT CONNECT ON DATABASE frachtboerse TO frachtboerse;
GRANT USAGE ON SCHEMA public TO frachtboerse;
GRANT CREATE ON SCHEMA public TO frachtboerse;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO frachtboerse;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO frachtboerse;

-- Schiffsboerse DB
CREATE DATABASE schiffsboerse;
CREATE USER schiffsboerse WITH ENCRYPTED PASSWORD 'schiffsboerse';
ALTER DATABASE schiffsboerse OWNER TO schiffsboerse;
GRANT CONNECT ON DATABASE schiffsboerse TO schiffsboerse;
GRANT USAGE ON SCHEMA public TO schiffsboerse;
GRANT CREATE ON SCHEMA public TO schiffsboerse;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO schiffsboerse;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO schiffsboerse;
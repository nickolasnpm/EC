-- Keycloak gets its own user and database on the same PostgreSQL instance.
-- PostgreSQL runs this once, when its data volume is first created.
CREATE ROLE keycloak LOGIN PASSWORD 'local-development-only';
CREATE DATABASE keycloak OWNER keycloak;
REVOKE CONNECT ON DATABASE keycloak FROM PUBLIC;
REVOKE CONNECT ON DATABASE education_centre FROM PUBLIC;

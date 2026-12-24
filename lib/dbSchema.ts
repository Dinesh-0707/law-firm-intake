// This app keeps its tables in its own Postgres schema, because the hosted database is
// shared with another demo whose schema tooling would otherwise drop them.
export const DB_SCHEMA = "law_intake";

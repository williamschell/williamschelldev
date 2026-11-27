// Supabase connection details. Only public values belong here: the project URL and the
// anon key. Security comes from Row Level Security, so these are safe to commit.
// Never put the service_role key in this file or anywhere else in this repo.
//
// This is the shared account project, the same one Streakle (gametracker/) uses, and the schema
// lives in gametracker/supabase/schema.sql. Keep these values the same as gametracker's
// js/config.js: both apps share this origin, so they share the browser's session, and signing in
// to one signs in to both. While these are blank, the Account page says accounts aren't set up
// and the planner works on its own.

const PRODUCTION = {
  url: 'https://frlsucgkuphttppesrmf.supabase.co',
  anonKey: 'sb_publishable_pYSQndZqkLHYCoQ07Tmk3Q_WJNFkkqs',
};

// A separate project for development, so testing never touches production data.
const DEVELOPMENT = {
  url: '',
  anonKey: '',
};

const isLocal = ['localhost', '127.0.0.1'].includes(window.location.hostname);

/** The connection details for wherever the app is running. */
export const SUPABASE = isLocal ? DEVELOPMENT : PRODUCTION;

/** Whether a backend has been set up for this environment. */
export const BACKEND_CONFIGURED = Boolean(SUPABASE.url && SUPABASE.anonKey);

# Paskuhan ng Angkan Patron

## Shared RSVP list on Vercel

RSVP names are stored in a PostgreSQL database so every visitor sees the same list. The database enforces case- and whitespace-insensitive uniqueness. The list is shown as bullets, and `/api/names` downloads a generated `names.txt` export.

1. Create a PostgreSQL database with a provider such as Neon.
2. Add its pooled, SSL-enabled connection string as the `DATABASE_URL` environment variable in the Vercel project settings.
3. Deploy the project. The RSVP API creates its table automatically on the first request.

For local development, set `DATABASE_URL` and run the project with `vercel dev`; opening `index.html` directly does not provide the API functions.

## Palaro participant page

Open `/yearend.html` to register a participant as bata or matanda. The first submission creates the `yearend_bata` and `yearend_matanda` tables automatically. Names are unique within each table, ignoring case and repeated whitespace.

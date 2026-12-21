# Database

Cloudflare D1 is the planned relational database.

## Migration rules
- Store ordered SQL migrations in `database/migrations`.
- Use immutable, sequential migration filenames, for example `0001_create_contacts.sql`.
- Never edit a migration after it has been applied to a shared or production database; add a new migration instead.
- Keep seed data separate in `database/seeds`.
- Do not provision or migrate production resources without explicit authorization.
- Document indexes, constraints, foreign keys, and data-retention implications.

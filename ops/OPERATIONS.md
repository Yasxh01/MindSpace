# MindTrace pilot operations

Use Node.js 24. From the project root run `npm ci` once and `npm start`. Open http://127.0.0.1:4173. The Windows launcher uses npm in a source checkout. Old ZIPs do not include these changes. Use a separate test database for staging.

## PDF study

Choose the document language before loading the PDF. The first 12 image-only pages can use OCR in the connected edition. A text PDF may have up to 400 pages, 50 MiB and three million extracted characters. **Explain** works independently of the prebuilt lessons. Try a phrase or question from the text. The default reader finds relevant definitions, context and examples with page references. Extracted text stays in the source language. Sparse slides, equations and bad scans may have too little text. The built-in lessons still have their own checks.

When a browser language model is already available, **Simplify on this device** can rephrase excerpts. Alternatively, configure `MT_LOCAL_MODEL` to the name of an installed text model served by Ollama on the server's loopback port 11434. Signed-in users can then explicitly submit excerpts and questions for an explanation. No model is installed by the app. Check generated claims against the pages.

Saving is explicit. A signed-in user can save an original PDF, reopen it from another browser and delete the saved copy. The database enforces 200 MiB per account. Removing the open file only clears the viewer. Stored copies last until deleted or the account is erased. Snapshots can outlive the original. Restrict filesystem access, encrypt storage, and set a deletion policy before using private documents.

## Optional providers

Use a private root `.env` and restart the server after changes. External credentials are never needed for local alias login. Leave unused variables unset.

- Email requires `MT_SMTP_URL` and `MT_MAIL_FROM`. Use an authenticated TLS connection, for example `smtps://USER:PASSWORD@smtp.example.org:465`, with URL-encoded credentials. Verify the sender with the mail provider. Sign in, open Classes, select Verify email, send the code and enter it. For password recovery use Forgot password on the sign-in page. Codes expire after 15 minutes. Only verified addresses can reset a password. The service does not require email to register.
- Register a confidential web client with [Google](https://developers.google.com/identity/openid-connect/openid-connect) and set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`. The callback is `https://YOUR_HOST/auth/google/callback`.
- Set `MT_ORIGIN` to the exact public HTTPS origin without a trailing slash. For local development omit it and register the exact loopback origin and callback path if supported. Sign-ins create separate student aliases keyed by provider subject. Existing teacher privileges are never inherited by email. Teacher registration uses the private `MT_TEACHER_KEY`.
- Test successful and cancelled login separately with Google. Verify delivery, abuse controls and recovery on a disposable account before opening enrollment. Password recovery revokes old sessions. Email changes and social account linking are not implemented.

## Supabase

Use a dedicated project in Mumbai (ap-south-1). MindTrace uses Supabase PostgreSQL through the server. The browser never receives database credentials. The private mindtrace schema stores accounts, course activity, sessions and PDFs as binary data. Row-level security is enabled without browser policies. Use a trusted server connection with schema owner privileges. Do not expose this schema via the Data API.

1. In the project Connect panel select the **session pooler** connection string. Store it as SUPABASE_DB_URL in the server's private .env. URL-encode the password. If the server needs a private certificate authority set SUPABASE_DB_CA to the project's CA certificate with escaped newlines. TLS verification stays on.
2. Run **npm run db:setup** once before starting the app. This installs the schema in supabase/migrations. Run **npm start** and check /health. When a URL is present the app stops on database connection failure rather than silently switching data stores.
3. Without a URL local startup uses SQLite. The two databases are separate. Configuring Supabase does not upload existing data. Keep the local files. The SQLite snapshot and restore tools below apply only to local mode. Arrange independent PostgreSQL backups and monitor database space, especially for large PDFs.
4. Supabase hosts the database. Run the Node web service separately. The Compose setup supports a Linux host with Docker Compose, MT_DOMAIN and a private MT_TEACHER_KEY. Set MT_ORIGIN for HTTPS reverse proxies. Use one server for live voting.
5. Google is the only social provider. Register the Google callback above on your web service domain. Alias accounts continue to work. Run **npm run test:postgres** to exercise the schema in a disposable PostgreSQL engine without cloud credentials.

## Monitoring and recovery

`GET /health` checks the database. With `MT_METRICS_TOKEN` set, `GET /metrics` requires an Authorization header with a Bearer token. The response contains process start time, request and error counts, open sockets, memory bytes, last successful backup timestamp and backup failures. Counters reset on restart. Monitor external availability, disk use, backup age, failures and error rates.

The command-line server takes an integrity-checked snapshot on startup and every 24 hours. The default directory is `.backups` or `MT_BACKUP_DIR`. It retains the seven most recent successful snapshots. Frequent restarts can shorten coverage. Keep encrypted off-host copies. Local snapshots share the host failure domain.

To recover, stop the app and keep the original files. Run `npm run restore -- PATH_TO_SNAPSHOT.sqlite recovered.sqlite` from a checkout on a trusted host. It verifies integrity, refuses existing destinations and removes sessions and one-time codes. Set `MT_DATABASE` to the new file for local startup. For Compose, restore into the data volume with the app stopped and set the service database path to the new filename. Verify permissions, sign-in, class history and a saved PDF before accepting traffic. Check the effect on accounts deleted after the backup.

## Verification

Run `npm test`, `npm run test:platform`, `npm run test:school` and `npm run test:classroom`. Browser tests use Edge. Platform tests use a mail test double, disposable SQLite files and 100 local reads with ten concurrent clients. This small sample does not determine production capacity. External identity, SMTP, model, Supabase, disaster recovery and concurrent upload tests should use staging accounts and synthetic data.

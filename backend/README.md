# SmartPlay persistence service

The React client calls the existing Worker. The Worker verifies Firebase identity and enforces class, role and family permissions. It can use either its existing R2 binding or the Spring Boot service in this folder. Only the Worker may call the service. It does not authenticate individual students. Never put a service key or database URL in a browser bundle.

## Local development

1. Install Java 17 or 21, Maven 3.9 and MySQL 8.4. In Eclipse use File → Import → Maven → Existing Maven Projects and select this folder.
2. Create an empty database with utf8mb4 and a dedicated user restricted to that database. The application runs schema.sql at startup. Grant CREATE on first startup or apply the schema separately, then set SPRING_SQL_INIT_MODE=never and grant SELECT, INSERT, UPDATE and DELETE.
3. In Run Configurations → Java Application → Environment set JDBC_URL, MYSQLUSER, MYSQLPASSWORD, PORT and SMARTPLAY_SERVICE_KEY. Use a random secret of at least 32 bytes. Use port 18089 for the local checks and a JDBC URL such as jdbc:mysql://localhost:3306/smartplay. Use a verified TLS connection for remote databases.
4. Run in.smartplay.Learning or run `mvn clean package` followed by `java -jar target/learning-1.0.0.jar` from this directory. GET /health returns ok after startup.
5. An alternative local setup uses Docker Compose. Set MYSQLPASSWORD and SMARTPLAY_SERVICE_KEY in the shell, then run `docker compose up --build` here. MySQL persists in a named volume.
6. In the Worker environment set SMARTPLAY_BACKEND to http://127.0.0.1:18089 for local testing and set the same service key. Production requires an HTTPS URL. The frontend development server alone cannot serve API requests.

## Testing

From the repository root, build the client and Worker first. Run `node verify.mjs` and, with the same service key in the shell, `node backend/check.mjs`. Use a disposable database. The integration check creates test profiles and rooms, simulates Firebase identity and exercises real HTTP and MySQL calls. It does not log in to Firebase.

## Deployment and data transfer

Build the Dockerfile using backend as the build context. Expose the service through HTTPS with access restricted to the application. Put the database on a private network, use encrypted backups and monitor failures. POST /v1/records requires the service bearer key. It supports get, list, put and delete using opaque, case-sensitive record IDs. Revision matching protects concurrent updates.

Leave both Worker settings unset to keep R2. There is no implicit migration or failover between stores. Before changing an existing site, pause writes, export a private backup, import each JSON value under its unchanged key with a fresh UUID revision, compare key counts and sample records, then test with a staging Worker. Enable both settings together after validation. To roll back, reconcile writes made in MySQL before returning to R2. Never commit an export, production secrets or personal records.

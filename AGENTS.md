# AGENTS.md

## Layout

- `preppath/` — Spring Boot 3.5 / Java 21 backend (Maven). Entry point: `src/main/java/com/preppath/preppath/PrepPathApplication.java`.
- `preppath-ui/` — React 19 + Vite 8 frontend. The entire UI is in `src/App.jsx` (~1.3k lines); navigation is `activePage` state, not React Router. Styling is in `src/App.css`.
- Run both apps together. Vite proxies `/api` to `http://localhost:8080` (`preppath-ui/vite.config.js`), so frontend code uses relative API URLs.

## Commands

Backend, from `preppath/`:

- `mvn spring-boot:run` — start on port 8080
- `mvn compile` — fastest backend verification
- `mvn test` — compiles, but there are currently no test sources
- No Maven wrapper is checked in; use system `mvn`.

Frontend, from `preppath-ui/`:

- `npm install`
- `npm run dev` — port 5173
- `npm run lint` — Oxlint
- `npm run build` — production build
- No typecheck or test scripts (plain JavaScript).

No CI workflows exist; verification is local compile/lint/build.

## Database and config

- MySQL 8 is required; there is no H2/test profile.
- Local DB credentials belong in `preppath/src/main/resources/application-local.properties`, which is gitignored. Do not commit, log, or echo its password.
- `application.properties` imports that file optionally and sets `spring.jpa.hibernate.ddl-auto=update`.
- Remove questions to force reseeding: `DataSeeder` inserts 25 questions across 5 topics only when `questionRepository.count() == 0`.
- Default test size is `app.test.question-count=10` in `application.properties`.

## Backend conventions

- Layers: `controller` -> `service` -> `repository`; JPA entities in `entity/`, request/response types in `dto/`.
- Getter/setter/constructors are written manually. Lombok is a dependency but is not used; constructor injection is the norm.
- Management CRUD endpoints return full entities. Active quiz sessions use `QuestionView`, which deliberately omits `correctOption` and `explanation`; only `SessionResultResponse` reveals answers after submission.
- CRUD controllers translate `RuntimeException` to 400/404 and handle validation errors with per-controller `@ExceptionHandler(MethodArgumentNotValidException.class)`.
- `SecurityConfig` permits all requests and disables CSRF. The security starter is present, but there is no authentication yet.
- Session flow: `POST /api/sessions/start` creates a `TestSession` plus one `Attempt` per served question; `POST /api/sessions/{id}/submit` scores it, sets `FINISHED`, and reveals correct answers. Resubmitting a finished session fails. Empty `topicIds` means all topics; the service shuffles then truncates to the requested count.

## API surface

- Topics: `/api/topics` (CRUD)
- Questions nested under topics: `/api/topics/{topicId}/questions` (CRUD)
- Sessions: `/api/sessions/start`, `/api/sessions/{id}/submit`
- The root `README.md` documents topics only and still says mock tests are planned; it is stale relative to the code.

## Gotchas

- Deleting a topic that still has questions, or a question referenced by attempts, hits database FK constraints. No cascade is configured, and these failures surface as 404.
- `Topic` does not own a question collection; query questions via `QuestionRepository.findByTopicId` / `findByTopicIdIn`.
- The topbar search filters only the topic grid; on the questions page it changes the placeholder but does not filter questions.
- Dashboard stats other than topic count are hardcoded placeholders, not derived from session data.

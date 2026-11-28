# PrepPath — Your Exam Companion

PrepPath is a full-stack mock test and study platform designed for government exam aspirants (APPSC / TGPSC). It helps students organize study topics, manage multiple-choice question banks, take timed-style mock tests, and review answers with explanations.

## Features

- **Topic Management**: Create, view, edit, search, and delete study topics. Topics with existing questions are protected from accidental deletion (`409 Conflict`).
- **Question Bank**: Add, edit, view, and delete multiple-choice questions (4 options, correct answer, difficulty level, and explanation) nested under each topic. Questions referenced by past test attempts are protected (`409 Conflict`).
- **Mock Test Sessions**: Start a mock test from selected topics (or all topics) with a configurable question count (`app.test.question-count`, default `10`). Active sessions withhold `correctOption` and `explanation` until submission.
- **Scoring & Answer Review**: Submit answers (including skipped questions) to receive a scored summary and per-question review showing your choice, the correct answer, and the explanation.
- **Seeded Starter Content**: Automatically seeds 25 original APPSC Group 2 style questions across 5 topics (`Indian Polity`, `Indian History`, `Indian Geography`, `General Science`, `Indian Economy`) on first startup when no questions exist.

## Technology Stack

### Frontend
- React 19
- Vite 8 (with `/api` dev proxy to `http://localhost:8080`)
- JavaScript
- CSS
- Lucide React icons

### Backend
- Java 21
- Spring Boot 3.5
- Spring Web
- Spring Data JPA
- Spring Validation
- Spring Security (currently permitting requests; authentication planned)
- Maven

### Database
- MySQL 8

## Project Structure

```text
PrepPath/
├── preppath/
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/preppath/preppath/
│       │   ├── config/         # DataSeeder, SecurityConfig
│       │   ├── controller/     # TopicController, QuestionController, TestSessionController
│       │   ├── dto/            # Request/response DTOs & QuestionView
│       │   ├── entity/         # Topic, Question, TestSession, Attempt, enums
│       │   ├── exception/      # Custom domain/HTTP exceptions
│       │   ├── repository/     # Spring Data JPA repositories
│       │   └── service/        # Business logic
│       └── resources/
│           └── application.properties
├── preppath-ui/
│   ├── public/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
├── AGENTS.md
├── .gitignore
└── README.md
```

## Prerequisites

Install the following before running the project:

- Java Development Kit (JDK) 21
- Apache Maven
- Node.js and npm
- MySQL Server 8
- Git

## Database Setup

1. Start MySQL Server.
2. Create the database:

```sql
CREATE DATABASE preppath;
```

3. Configure your local database connection in:

`preppath/src/main/resources/application-local.properties`

Example:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/preppath
spring.datasource.username=root
spring.datasource.password=YOUR_LOCAL_PASSWORD
```

Replace `YOUR_LOCAL_PASSWORD` with your own MySQL password. Never commit this local file or publish database credentials.

The main `application.properties` imports the optional local configuration file (`optional:application-local.properties`) and sets `spring.jpa.hibernate.ddl-auto=update`. Keep `application-local.properties` excluded through `.gitignore`.

## Running the Backend

Open a terminal at the backend directory:

```bash
cd preppath
mvn spring-boot:run
```

The backend runs at `http://localhost:8080`.

## Running the Frontend

Open another terminal at the frontend directory:

```bash
cd preppath-ui
npm install
npm run dev
```

Open the local URL displayed by Vite, usually `http://localhost:5173`. Keep both applications running while using the app.

## REST API

Base URL: `http://localhost:8080`

### Topics

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/topics` | Retrieve all topics |
| GET | `/api/topics/{id}` | Retrieve one topic |
| POST | `/api/topics` | Create a topic |
| PUT | `/api/topics/{id}` | Update a topic |
| DELETE | `/api/topics/{id}` | Delete a topic (`409` if questions reference it) |

### Questions (nested under Topics)

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/topics/{topicId}/questions` | List all questions for a topic |
| GET | `/api/topics/{topicId}/questions/{id}` | Retrieve one question in a topic |
| POST | `/api/topics/{topicId}/questions` | Create a question under a topic |
| PUT | `/api/topics/{topicId}/questions/{id}` | Update a question |
| DELETE | `/api/topics/{topicId}/questions/{id}` | Delete a question (`409` if attempts reference it) |

### Test Sessions

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/sessions/start` | Start a new mock test session (`topicIds`, `questionCount`) |
| POST | `/api/sessions/{id}/submit` | Submit answers, score the session, and return per-question review |

### Example: Start a Test Session

```bash
curl -X POST http://localhost:8080/api/sessions/start ^
  -H "Content-Type: application/json" ^
  -d "{\"topicIds\":[],\"questionCount\":5}"
```

The command above uses Windows Command Prompt syntax.

## Current Status

PrepPath currently supports:
- Topic CRUD and topic search
- Question bank CRUD under each topic
- Mock test session creation, answering/skipping, scoring, and post-submission answer review

Planned next phases:
- Adaptive question selection based on per-topic accuracy and real dashboard analytics
- User registration, login, and JWT-based authentication
- AI-generated explanations for wrong answers
- Dockerized deployment

## Repository

GitHub: https://github.com/srikar545/PrepPath

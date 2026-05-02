# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Run the application
mvn spring-boot:run

# Clean build and run
mvn clean spring-boot:run

# Build JAR
mvn clean package

# Run tests
mvn test

# Run a single test class
mvn test -Dtest=ClassName

# Compile only
mvn compile
```

The server starts on `http://localhost:8080`. The frontend is expected on `http://localhost:3000` (CORS configured).

## Database Setup

Oracle XE is required. Before first run, execute `src/main/resources/init-oracle.sql` as SYSDBA to create the `employee_mgmt` schema user. JPA is configured with `ddl-auto=none`, so tables must exist before startup — use `create-schema.sql` or switch to `ddl-auto=update` for development.

Connection: `jdbc:oracle:thin:@//localhost:1521/XE`, user `employee_mgmt`, password `employee123`.

## Architecture

Standard layered Spring Boot REST API:

```
controller/ → service/ → repository/ → entity/
```

- **`entity/`** — JPA-mapped Oracle tables: `EM_USERS`, `EM_TEAMS`, `EM_TEAM_MEMBERS`, `EM_TASKS`. All use Hibernate sequences (`EM_*_SEQ`).
- **`dto/`** — Request/response objects separate from entities. Each domain has its own DTO file (e.g., `TaskDto.java` contains both request and response DTOs).
- **`security/`** — `JwtTokenProvider` generates/validates tokens; `JwtAuthenticationFilter` (OncePerRequestFilter) validates Bearer tokens on each request; `UserDetailsServiceImpl` bridges to Spring Security.
- **`config/SecurityConfig.java`** — Declares public routes (`/api/auth/**`), stateless session, and CORS for `localhost:3000`.
- **`exception/`** — `AppException` (custom RuntimeException with HttpStatus) + `GlobalExceptionHandler` (`@RestControllerAdvice`) handles all errors uniformly.

## Key Domain Rules

- **Roles:** `ADMIN`, `MANAGER`, `MEMBER` — stored on the `User` entity.
- **Task statuses:** `TODO → IN_PROGRESS → IN_REVIEW → DONE` (also `CANCELLED`). Patch endpoint `PATCH /api/tasks/{id}/status` updates status only.
- **Task priorities:** `LOW`, `MEDIUM`, `HIGH`, `CRITICAL`.
- **Teams use soft delete** — `isActive` flag; `GET /api/teams` returns only active teams.
- **TeamMember** is a join entity (not a simple `@ManyToMany`) to capture `joined_at` timestamp.
- Duplicate username/email and duplicate team membership are rejected in the service layer.

## Security

JWT secret and expiration are in `application.properties` (`app.jwt.secret`, `app.jwt.expiration-ms=86400000`). Tokens go in the `Authorization: Bearer <token>` header. Passwords are BCrypt-hashed.

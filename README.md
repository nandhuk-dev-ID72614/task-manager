# Task Manager

A web application for managing tasks with priorities and due dates.

## Features
- Create, view, update and delete tasks
- Priorities (LOW, MEDIUM, HIGH) and due dates
- Search by title; filter by priority and completion
- Input validation
- Data saved in an H2 file database (`./data/`)

## Architecture
    Browser (HTML/CSS/JS) -> REST API (TaskController) -> TaskRepository (Spring Data JPA) -> H2 database

The frontend files go in `src/main/resources/static/`, so the same server serves the page and the API.

## Run
Requires Java 17 or newer and Maven.

    mvn test
    mvn spring-boot:run

The API is then at http://localhost:8080/api/tasks

## API
| Method | Path | Result |
|---|---|---|
| GET | /api/tasks?search=&priority=&completed= | 200, list (all filters optional) |
| GET | /api/tasks/{id} | 200, or 404 |
| POST | /api/tasks | 201, or 400 if invalid |
| PUT | /api/tasks/{id} | 200, or 400 / 404 (send all fields) |
| DELETE | /api/tasks/{id} | 204, or 404 |

Request body for POST and PUT:

    {"title": "Write report", "description": "Draft", "priority": "HIGH", "dueDate": "2027-01-02", "completed": false}

`title` is required (max 100 characters); `description` is max 500. The response has the same fields plus `id`.

Example:

    curl -X POST http://localhost:8080/api/tasks -H "Content-Type: application/json" -d "{\"title\":\"Demo\"}"

## Authors and contributions
- Nandhu Krishna Gopalakrishna Pillai (72614): backend, database, REST API, tests
- Abhinav Vinod (73352): frontend (HTML, CSS, JavaScript UI, API integration, filtering, and screenshots)


## Screenshots
![Task Manager UI](screenshots/pp.png)


## Demo link
Local deployment: run `mvn spring-boot:run` and open `http://localhost:8080`.


# PathWeave — Career Skill Graph Explorer

PathWeave is a full-stack graph database application that helps people understand **how their current skills connect to a target career role**.

Instead of treating skills as a flat checklist, PathWeave models people, skills, job roles, courses, and their relationships as a graph. The application identifies missing skills, recommends useful next skills, and discovers multi-hop career paths between a person's existing knowledge and the requirements of a target role.

The project was built for the **Wexa AI CognoDB Take-Home Assignment**.

---

## Why a graph database?

Career development is naturally relationship-driven.

A person's skills are connected to other skills, job roles require combinations of skills, and courses teach those skills. Some of the most useful questions therefore depend on traversing relationships rather than simply filtering rows.

For example:

- Which skills connect my current profile to a target role?
- Which related skill provides the shortest bridge toward a role?
- Which missing skill is already close to something I know?
- Which course teaches a skill that would improve my readiness?
- How can an existing skill lead to a target role through multiple relationships?

A relational implementation would typically require several junction tables such as:

- `person_skills`
- `role_skills`
- `course_skills`
- `related_skills`

As traversal depth increases, queries require increasingly complex joins and recursive logic.

With a graph database, relationships are first-class data. PathWeave can directly traverse:

`Person → Skill → Related Skill → Role`

using Cypher.

This makes both the data model and the queries closely match the real-world problem.

---

## Features

PathWeave provides:

- Person/profile selection
- Target role selection
- Current skill overview
- Missing skill analysis
- Career readiness percentage
- Ranked next-skill recommendations
- Course recommendations
- Multi-hop career path discovery
- CognoDB database health checking
- Loading states
- Empty states
- API/database error handling
- Responsive user interface

---

## Data model

```mermaid
graph LR
    P[Person] -->|HAS_SKILL level| S[Skill]
    P -->|INTERESTED_IN| R[Role]
    R -->|REQUIRES importance| S
    S -->|RELATED_TO weight| S2[Skill]
    C[Course] -->|TEACHES| S
```

### Node labels

#### Person

Represents a sample user whose career path is being explored.

Properties:

- `id`
- `name`
- `title`
- `city`

#### Skill

Represents a technical or professional skill.

Properties:

- `name`
- `category`

Examples:

- Node.js
- Docker
- AWS
- Java
- Spring Boot
- System Design
- Graph Databases

#### Role

Represents a target career role.

Properties:

- `name`
- `level`

Examples:

- Backend Engineer
- Java Backend Engineer
- Platform Engineer
- Graph Application Engineer

#### Course

Represents a learning resource associated with one or more skills.

Properties:

- `id`
- `title`
- `provider`
- `url`

---

## Relationships

### HAS_SKILL

```text
(:Person)-[:HAS_SKILL {level}]->(:Skill)
```

Connects a person to a skill they currently have.

The `level` property represents the person's proficiency.

---

### INTERESTED_IN

```text
(:Person)-[:INTERESTED_IN]->(:Role)
```

Represents a role that a person is interested in pursuing.

---

### REQUIRES

```text
(:Role)-[:REQUIRES {importance}]->(:Skill)
```

Connects a role to the skills required for that role.

The `importance` property represents how important that skill is for the role.

---

### RELATED_TO

```text
(:Skill)-[:RELATED_TO {weight}]->(:Skill)
```

Connects related skills.

Examples:

```text
Docker → AWS
REST APIs → System Design
Java → Spring Boot
Spring Boot → Microservices
Graph Databases → Cypher
```

The `weight` property represents the strength of the relationship.

---

### TEACHES

```text
(:Course)-[:TEACHES]->(:Skill)
```

Connects learning resources to the skills they teach.

---

## Example graph traversal

One of the working graph paths in the application is:

```text
Aarav Mehta
     |
 HAS_SKILL
     ↓
   Docker
     |
 RELATED_TO
     ↓
    AWS
     ↑
 REQUIRES
     |
Platform Engineer
```

Another example is:

```text
Aarav Mehta
     |
 HAS_SKILL
     ↓
 REST APIs
     |
 RELATED_TO
     ↓
System Design
     ↑
 REQUIRES
     |
Platform Engineer
```

These paths demonstrate how the graph can connect a person's existing knowledge to skills required by a target role.

---

## Main graph queries

### 1. Skill-gap query

For a selected person and target role, PathWeave compares the person's current skills with the skills required by the target role.

Conceptually:

```cypher
MATCH (r:Role {name: $roleName})-[req:REQUIRES]->(required:Skill)

OPTIONAL MATCH
  (p:Person {id: $personId})-[owned:HAS_SKILL]->(required)

WITH required, req, owned
WHERE owned IS NULL

RETURN required.name AS skill,
       required.category AS category,
       req.importance AS importance
```

This returns only the skills the person is currently missing.

---

## 2. Multi-hop career path

The career-path query traverses multiple graph relationships:

```text
Person
  → HAS_SKILL
Skill
  → RELATED_TO
Skill
  ← REQUIRES
Role
```

The query used by the application is parameterised:

```cypher
MATCH (p:Person {id: $personId})-[:HAS_SKILL]->(current:Skill)

MATCH (current)-[:RELATED_TO]-(bridge:Skill)

MATCH (role:Role {name: $roleName})-[:REQUIRES]->(bridge)

RETURN current.name AS fromSkill,
       bridge.name AS targetSkill,
       role.name AS role,
       [current.name, bridge.name, role.name] AS path,
       3 AS totalHops

ORDER BY current.name, bridge.name

LIMIT 12
```

For:

```text
Person: Aarav Mehta
Target role: Platform Engineer
```

the graph returns paths including:

```text
Docker → AWS → Platform Engineer
```

and:

```text
REST APIs → System Design → Platform Engineer
```

This demonstrates a multi-hop graph traversal and is one of the main reasons a graph database fits this use case.

---

## 3. Graph-native skill recommendations

PathWeave also ranks missing skills based on:

- role importance
- how many existing skills connect to the missing skill
- relationship strength

Conceptually:

```text
recommendation score
    =
role importance
    +
number of connected current skills
    +
relationship strength
```

For example, if a person already knows Docker and the target role requires AWS, the relationship:

```text
Docker → RELATED_TO → AWS
```

increases AWS's recommendation score.

This type of neighbourhood-based recommendation is naturally represented using graph traversal.

---

## Parameterised Cypher

All user-controlled values are passed as query parameters.

For example:

```js
await runQuery(
  `
    MATCH (p:Person {id: $personId})
    RETURN p
  `,
  { personId }
);
```

No user input is concatenated directly into Cypher strings.

This keeps query construction predictable and avoids string-concatenated database queries.

---

## Technology stack

### Frontend

- React
- Vite
- JavaScript
- CSS

### Backend

- Node.js
- Express.js
- Neo4j JavaScript Driver

### Database

- CognoDB Cloud
- openCypher
- Bolt protocol

---

## Project structure

```text
cognodb/
│
├── backend/
│   │
│   ├── scripts/
│   │   └── seed.js
│   │
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js
│   │   │
│   │   ├── controllers/
│   │   │   └── career.controller.js
│   │   │
│   │   ├── middleware/
│   │   │   └── error.middleware.js
│   │   │
│   │   ├── routes/
│   │   │   └── career.routes.js
│   │   │
│   │   ├── services/
│   │   │   └── career.service.js
│   │   │
│   │   ├── utils/
│   │   │
│   │   └── app.js
│   │
│   ├── .env.example
│   ├── package.json
│   └── package-lock.json
│
├── frontend/
│   │
│   ├── src/
│   ├── .env.example
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── docs/
│   └── screenshots/
│       ├── dashboard.png
│       └── path-explorer.png
│
├── .gitignore
├── queries.cypher
├── ASSIGNMENT_CHECKLIST.md
└── README.md
```

---

# CognoDB Cloud setup

## 1. Create a CognoDB account

Create an account using CognoDB Cloud.

Create a free `c0` database instance.

The free instance is sufficient for the demonstration dataset used by PathWeave.

---

## 2. Save the database credentials

After creating the instance, CognoDB provides:

```text
Connection URI
Username
Password
```

The URI follows a format similar to:

```text
bolt+s://your-instance.databases.cognodb.cloud
```

The default username is:

```text
cognodb
```

Save the generated password securely when the instance is created.

Do not commit credentials to Git.

---

## 3. Configure backend environment variables

Go to:

```bash
cd backend
```

Copy:

```text
.env.example
```

to:

```text
.env
```

Example configuration:

```env
PORT=5000

COGNODB_URI=bolt+s://your-instance.databases.cognodb.cloud
COGNODB_USERNAME=cognodb
COGNODB_PASSWORD=your-password

FRONTEND_URL=http://localhost:5173
```

Actual credentials must only be stored in `.env`.

---

## Environment variable security

The repository's `.gitignore` excludes:

```gitignore
.env
.env.*
```

while keeping:

```gitignore
!.env.example
```

This allows developers to see which variables are required without exposing real database credentials.

---

# Installation

Clone the repository:

```bash
git clone <repository-url>
```

Enter the project:

```bash
cd cognodb
```

---

# Backend setup

Go to the backend directory:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Configure `.env`.

Then seed the database:

```bash
npm run seed
```

A successful seed prints:

```text
Seed complete: demo graph created successfully.
```

Start the backend:

```bash
npm run dev
```

The backend runs at:

```text
http://localhost:5000
```

---

# Frontend setup

Open another terminal.

From the project root:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start Vite:

```bash
npm run dev
```

Open:

```text
http://localhost:5173
```

---

# API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Check API and CognoDB connection |
| GET | `/api/people` | Return available profiles |
| GET | `/api/roles` | Return available target roles |
| GET | `/api/overview/:personId` | Return profile and current skills |
| GET | `/api/gap/:personId?role=...` | Find skills missing for a role |
| GET | `/api/paths/:personId?role=...` | Discover graph-based career paths |
| GET | `/api/recommendations/:personId?role=...` | Return ranked next skills and courses |

---

## Health endpoint

Example:

```text
GET /api/health
```

Successful response:

```json
{
  "status": "ok",
  "database": "connected"
}
```

---

## Career-path endpoint

Example:

```text
GET /api/paths/p1?role=Platform%20Engineer
```

Example response:

```json
{
  "data": [
    {
      "fromSkill": "Docker",
      "targetSkill": "AWS",
      "role": "Platform Engineer",
      "path": [
        "Docker",
        "AWS",
        "Platform Engineer"
      ],
      "totalHops": 3
    },
    {
      "fromSkill": "REST APIs",
      "targetSkill": "System Design",
      "role": "Platform Engineer",
      "path": [
        "REST APIs",
        "System Design",
        "Platform Engineer"
      ],
      "totalHops": 3
    }
  ]
}
```

---

# Seed data

The project includes realistic demonstration data for:

- people
- skills
- roles
- courses
- person-to-skill relationships
- role-to-skill requirements
- skill-to-skill relationships
- course-to-skill relationships

Example people include:

```text
Aarav Mehta
Nisha Rao
Kabir Shah
```

Example target roles include:

```text
Backend Engineer
Java Backend Engineer
Platform Engineer
Graph Application Engineer
```

The seed script also creates uniqueness constraints so repeated seed runs remain predictable.

Run it using:

```bash
cd backend
npm run seed
```

---

# Error handling

The backend verifies the CognoDB connection during startup.

If the database is unavailable, the application handles the failure gracefully rather than exposing raw database-driver details.

The health endpoint also provides a simple way to verify database connectivity.

Example successful response:

```json
{
  "status": "ok",
  "database": "connected"
}
```

The frontend includes an API/database error state and retry behaviour.

---

# UI and UX

The frontend was designed so that a non-technical user can explore the graph without needing to understand Cypher.

The main workflow is:

```text
Choose profile
      ↓
Choose target role
      ↓
View current skills
      ↓
View missing skills
      ↓
Check readiness
      ↓
Explore recommended skills
      ↓
Explore multi-hop career paths
```

The application includes:

- clear profile and role selectors
- readable typography
- loading states
- empty states
- error states
- responsive layout
- ranked recommendations
- course suggestions
- visual career-path results

---

# Screenshots

## Career Skill Dashboard

PathWeave compares a person's current skills with the requirements of a selected target role and recommends useful skills to learn next.

![PathWeave Dashboard](docs/screenshots/dashboard.png)

---

## Multi-hop Career Paths

For **Aarav Mehta → Platform Engineer**, PathWeave discovers graph paths including:

```text
Docker → AWS → Platform Engineer
```

and:

```text
REST APIs → System Design → Platform Engineer
```

![PathWeave Multi-hop Career Paths](docs/screenshots/path-explorer.png)

---

# Deployment

The application can be deployed using free hosting tiers.

A suitable deployment setup is:

```text
React frontend
      ↓
Vercel
      ↓
Node.js / Express API
      ↓
Render
      ↓
CognoDB Cloud
```

### Backend environment variables

Configure the deployed backend with:

```text
COGNODB_URI
COGNODB_USERNAME
COGNODB_PASSWORD
FRONTEND_URL
```

### Frontend environment variable

Configure:

```text
VITE_API_URL
```

with the deployed backend API URL.

For example:

```text
https://your-backend.example.com/api
```

Do not commit production credentials to GitHub.

---

# Hosted demo

**Live application:** Add deployed application URL here after deployment.

```text
https://your-pathweave-app.example.com
```

---

# Screen recording

A short walkthrough recording demonstrates:

1. PathWeave's use case
2. Profile selection
3. Target role selection
4. Current and missing skills
5. Skill recommendations
6. Multi-hop graph traversal
7. CognoDB-backed API functionality

**Recording:** Add recording URL here before submission.

---

# Architecture

The application intentionally uses a small layered architecture.

```text
React UI
   ↓
API Client
   ↓
Express Routes
   ↓
Controller
   ↓
Career Service
   ↓
Neo4j Driver
   ↓
CognoDB
```

### `db.js`

Owns the Neo4j driver and CognoDB connection lifecycle.

### Controllers

Read HTTP inputs and shape API responses.

### Career service

Contains application-specific graph queries and recommendation logic.

### Routes

Expose the HTTP API.

### `seed.js`

Creates the demonstration graph, relationships, and database constraints.

### Frontend

Consumes the REST API and presents graph insights in a non-technical interface.

---

# Engineering decisions

A few decisions were intentionally kept simple.

### Official database driver

The application uses the official Neo4j JavaScript driver to communicate with CognoDB over Bolt.

### Parameterised queries

Cypher values are provided through parameters rather than string concatenation.

### Environment-based configuration

Database credentials are never hard-coded into application source files.

### Layered backend

Database logic lives in the service layer instead of controllers.

### Small seed dataset

The dataset is intentionally small enough for the CognoDB free tier while still demonstrating meaningful graph traversal.

### Intentional UI states

Loading, empty, and failure scenarios are handled explicitly instead of assuming every query always returns data.

---

# Technical challenge

One interesting challenge was implementing the career-path traversal.

The application needed to answer:

> How can a skill the person already has connect to a different skill required by the target role?

The graph representation makes this relationship explicit:

```text
(Person)-[:HAS_SKILL]->(Current Skill)
(Current Skill)-[:RELATED_TO]-(Bridge Skill)
(Role)-[:REQUIRES]->(Bridge Skill)
```

This allows PathWeave to discover paths such as:

```text
Docker
   ↓
AWS
   ↓
Platform Engineer
```

without manually joining multiple relational mapping tables.

---

# Future improvements

With more development time, PathWeave could support:

- user-created profiles
- editable skill levels
- dynamic job-role creation
- larger real-world skill datasets
- shortest-path exploration
- skill graph visualization
- authentication
- saved career plans
- course completion tracking
- graph-based similarity between professionals
- personalised learning roadmaps

---

# Interview walkthrough

The project is intentionally structured so every major component can be explained clearly.

A simple walkthrough is:

1. `db.js` manages the CognoDB driver.
2. `seed.js` creates nodes and relationships.
3. Routes define the API.
4. Controllers handle HTTP inputs and responses.
5. `career.service.js` contains the Cypher queries.
6. All dynamic query values use parameters.
7. React calls the REST API.
8. The UI converts graph results into career recommendations.
9. The multi-hop query demonstrates why graph traversal is useful for this problem.

---

# Author

Built as part of the **Wexa AI CognoDB Take-Home Assignment**.
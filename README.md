# 🚀 NestJS REST API with PostgreSQL (Supabase)

A production-ready NestJS REST API featuring JWT authentication, user management, and task CRUD operations with PostgreSQL (Supabase) database integration.

[![Node.js](https://img.shields.io/badge/Node.js-18.x-green.svg)](https://nodejs.org/)
[![NestJS](https://img.shields.io/badge/NestJS-10.x-red.svg)](https://nestjs.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue.svg)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Supabase-336791.svg)](https://supabase.com/)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED.svg)](https://www.docker.com/)

---

## 📑 Table of Contents

- [Features](#-features)
- [Architecture Overview](#-architecture-overview)
- [System Flow Diagrams](#-system-flow-diagrams)
- [Database Structure](#-database-structure)
- [API Sequence Diagrams](#-api-sequence-diagrams)
- [Class Diagrams (UML)](#-class-diagrams-uml)
- [Prerequisites](#-prerequisites)
- [Installation](#-installation)
- [Docker Deployment](#-docker-deployment)
- [API Documentation](#-api-documentation)
- [Testing](#-testing)
- [Project Structure](#-project-structure)

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🔐 **JWT Authentication** | Secure token-based authentication with configurable expiration |
| 👤 **User Management** | Registration, login, and profile management |
| 📝 **Task CRUD** | Full create, read, update, delete operations with pagination |
| 🛡️ **Security** | Helmet, CORS, bcrypt password hashing, input validation |
| 🐳 **Docker Ready** | Multi-stage Dockerfile with production optimizations |
| ✅ **Tested** | 51 unit tests with comprehensive coverage |
| 📊 **PostgreSQL** | Supabase integration with TypeORM |

---

## 🏗️ Architecture Overview

### High-Level Architecture

```mermaid
flowchart TB
    subgraph Client["🖥️ Client Layer"]
        WEB[Web Browser]
        MOBILE[Mobile App]
        POSTMAN[Postman/cURL]
    end

    subgraph API["🔧 NestJS API Layer"]
        MAIN[main.ts<br/>Bootstrap]
        
        subgraph Middleware["Middleware"]
            HELMET[Helmet<br/>Security Headers]
            CORS[CORS<br/>Cross-Origin]
            VALIDATION[ValidationPipe<br/>Input Validation]
        end
        
        subgraph Modules["Feature Modules"]
            AUTH[Auth Module]
            USERS[Users Module]
            TASKS[Tasks Module]
        end
        
        subgraph Common["Common"]
            FILTER[Exception Filter]
            GUARD[JWT Guard]
            DECORATOR[GetUser Decorator]
        end
    end

    subgraph Database["💾 Database Layer"]
        SUPABASE[(Supabase<br/>PostgreSQL)]
    end

    Client --> MAIN
    MAIN --> Middleware
    Middleware --> Modules
    Modules --> Common
    AUTH --> SUPABASE
    USERS --> SUPABASE
    TASKS --> SUPABASE
```

### Request Processing Flow

```mermaid
flowchart LR
    A[HTTP Request] --> B{Route Match?}
    B -->|No| C[404 Not Found]
    B -->|Yes| D[ValidationPipe]
    D -->|Invalid| E[400 Bad Request]
    D -->|Valid| F{Protected Route?}
    F -->|No| G[Controller]
    F -->|Yes| H[JwtAuthGuard]
    H -->|Invalid Token| I[401 Unauthorized]
    H -->|Valid Token| J[JwtStrategy]
    J --> K[Load User from DB]
    K --> G
    G --> L[Service Layer]
    L --> M[TypeORM Repository]
    M --> N[(PostgreSQL)]
    N --> O[Response]
```

---

## 📊 System Flow Diagrams

### Application Startup Flow

```mermaid
flowchart TD
    START([Application Start]) --> NEST[NestFactory.create]
    NEST --> CONFIG[Load ConfigModule]
    CONFIG --> TYPEORM[Initialize TypeORM]
    TYPEORM --> CONNECT{Connect to DB?}
    CONNECT -->|Success| SYNC[Sync Entities]
    CONNECT -->|Failure| ERROR[Exit with Error]
    SYNC --> HELMET_MW[Apply Helmet Middleware]
    HELMET_MW --> CORS_MW[Enable CORS]
    CORS_MW --> VALIDATION_MW[Apply Global ValidationPipe]
    VALIDATION_MW --> FILTER_MW[Apply Exception Filter]
    FILTER_MW --> LISTEN[Listen on PORT]
    LISTEN --> READY([Server Ready 🚀])
```

### Authentication Flow

```mermaid
flowchart TD
    subgraph Registration["📝 User Registration"]
        R1[POST /auth/register] --> R2[Validate DTO]
        R2 --> R3{Email Exists?}
        R3 -->|Yes| R4[409 Conflict]
        R3 -->|No| R5[Hash Password<br/>bcrypt 10 rounds]
        R5 --> R6[Create User]
        R6 --> R7[Return User<br/>without password]
    end

    subgraph Login["🔑 User Login"]
        L1[POST /auth/login] --> L2[Validate DTO]
        L2 --> L3[Find User by Email]
        L3 --> L4{User Found?}
        L4 -->|No| L5[401 Unauthorized]
        L4 -->|Yes| L6[Compare Password<br/>bcrypt.compare]
        L6 --> L7{Password Valid?}
        L7 -->|No| L5
        L7 -->|Yes| L8[Generate JWT]
        L8 --> L9[Return Token + User]
    end

    subgraph Protected["🔒 Protected Route Access"]
        P1[Request with Token] --> P2[JwtAuthGuard]
        P2 --> P3[Extract Bearer Token]
        P3 --> P4{Token Valid?}
        P4 -->|No| P5[401 Unauthorized]
        P4 -->|Yes| P6[Decode Payload]
        P6 --> P7[Load User from DB]
        P7 --> P8[Attach to Request]
        P8 --> P9[Proceed to Controller]
    end
```

### Task Operations Flow

```mermaid
flowchart TD
    subgraph Create["➕ Create Task"]
        C1[POST /tasks] --> C2[JWT Guard]
        C2 --> C3[Validate CreateTaskDto]
        C3 --> C4[Extract User from Request]
        C4 --> C5[Create Task with userId]
        C5 --> C6[Save to Database]
        C6 --> C7[Return Created Task]
    end

    subgraph Read["📖 Read Tasks"]
        RD1[GET /tasks] --> RD2[JWT Guard]
        RD2 --> RD3[Parse Query Params<br/>page, limit]
        RD3 --> RD4[Query Tasks<br/>WHERE userId = user.id]
        RD4 --> RD5[Apply Pagination]
        RD5 --> RD6[Return Paginated Result]
    end

    subgraph Update["✏️ Update Task"]
        U1[PATCH /tasks/:id] --> U2[JWT Guard]
        U2 --> U3[Parse UUID]
        U3 --> U4[Find Task by ID]
        U4 --> U5{Task Exists?}
        U5 -->|No| U6[404 Not Found]
        U5 -->|Yes| U7{Owner Check}
        U7 -->|Fail| U8[403 Forbidden]
        U7 -->|Pass| U9[Update Fields]
        U9 --> U10[Save and Return]
    end

    subgraph Delete["🗑️ Delete Task"]
        D1[DELETE /tasks/:id] --> D2[JWT Guard]
        D2 --> D3[Find Task]
        D3 --> D4{Owner Check}
        D4 -->|Fail| D5[403 Forbidden]
        D4 -->|Pass| D6[Delete from DB]
        D6 --> D7[204 No Content]
    end
```

---

## 💾 Database Structure

### Entity Relationship Diagram

```mermaid
erDiagram
    USERS {
        uuid id PK "Primary Key - Auto Generated"
        varchar email UK "Unique, Indexed"
        varchar password "Hashed with bcrypt"
        varchar name "User display name"
        timestamp created_at "Auto-generated"
        timestamp updated_at "Auto-updated"
    }

    TASKS {
        uuid id PK "Primary Key - Auto Generated"
        varchar title "Max 255 chars"
        text description "Optional, Max 2000 chars"
        enum status "pending | in-progress | completed"
        timestamp due_date "Optional"
        uuid user_id FK "Foreign Key to Users"
        timestamp created_at "Auto-generated"
        timestamp updated_at "Auto-updated"
    }

    USERS ||--o{ TASKS : "owns"
```

### Database Schema Details

| Table | Column | Type | Constraints | Description |
|-------|--------|------|-------------|-------------|
| **users** | id | UUID | PRIMARY KEY | Auto-generated unique identifier |
| | email | VARCHAR(255) | UNIQUE, NOT NULL, INDEX | User's email address |
| | password | VARCHAR(255) | NOT NULL | Bcrypt hashed password |
| | name | VARCHAR(100) | NOT NULL | User's display name |
| | created_at | TIMESTAMP | DEFAULT NOW() | Record creation time |
| | updated_at | TIMESTAMP | ON UPDATE | Last update time |
| **tasks** | id | UUID | PRIMARY KEY | Auto-generated unique identifier |
| | title | VARCHAR(255) | NOT NULL | Task title |
| | description | TEXT | NULLABLE | Task description |
| | status | ENUM | DEFAULT 'pending' | Task status |
| | due_date | TIMESTAMP | NULLABLE | Task due date |
| | user_id | UUID | FOREIGN KEY, INDEX | Reference to users.id |
| | created_at | TIMESTAMP | DEFAULT NOW() | Record creation time |
| | updated_at | TIMESTAMP | ON UPDATE | Last update time |

---

## 📡 API Sequence Diagrams

### User Registration Sequence

```mermaid
sequenceDiagram
    autonumber
    participant C as Client
    participant AC as AuthController
    participant AS as AuthService
    participant US as UsersService
    participant DB as PostgreSQL

    C->>+AC: POST /auth/register
    Note over C,AC: {email, password, name}
    
    AC->>AC: Validate RegisterDto
    AC->>+AS: register(registerDto)
    AS->>+US: create(createUserDto)
    
    US->>+DB: findOne({email})
    DB-->>-US: null (not found)
    
    US->>US: bcrypt.hash(password, 10)
    US->>+DB: save(user)
    DB-->>-US: savedUser
    
    US-->>-AS: user (with password)
    AS->>AS: Remove password field
    AS-->>-AC: user (without password)
    AC-->>-C: 201 Created
    Note over C,AC: {id, email, name, createdAt}
```

### User Login Sequence

```mermaid
sequenceDiagram
    autonumber
    participant C as Client
    participant AC as AuthController
    participant AS as AuthService
    participant US as UsersService
    participant JWT as JwtService
    participant DB as PostgreSQL

    C->>+AC: POST /auth/login
    Note over C,AC: {email, password}
    
    AC->>AC: Validate LoginDto
    AC->>+AS: login(loginDto)
    AS->>+US: findByEmailWithPassword(email)
    US->>+DB: findOne({email})
    DB-->>-US: user with password
    US-->>-AS: user
    
    AS->>AS: bcrypt.compare(password, hash)
    
    alt Password Valid
        AS->>+JWT: sign({email, sub: userId})
        JWT-->>-AS: accessToken
        AS-->>AC: {access_token, user}
        AC-->>C: 200 OK
    else Password Invalid
        AS-->>AC: UnauthorizedException
        AC-->>C: 401 Unauthorized
    end
    
    deactivate AS
    deactivate AC
```

### Create Task Sequence

```mermaid
sequenceDiagram
    autonumber
    participant C as Client
    participant JG as JwtAuthGuard
    participant JS as JwtStrategy
    participant TC as TasksController
    participant TS as TasksService
    participant DB as PostgreSQL

    C->>+JG: POST /tasks
    Note over C,JG: Authorization: Bearer <token>
    
    JG->>+JS: validate(payload)
    JS->>+DB: findOne({id: payload.sub})
    DB-->>-JS: user
    JS-->>-JG: user attached to request
    
    JG->>+TC: create(createTaskDto, user)
    TC->>+TS: create(dto, user)
    TS->>TS: Build task entity
    TS->>+DB: save(task)
    DB-->>-TS: savedTask
    TS-->>-TC: task
    TC-->>-JG: task
    JG-->>-C: 201 Created
    Note over C,JG: {id, title, status, userId, ...}
```

### Get Tasks with Pagination Sequence

```mermaid
sequenceDiagram
    autonumber
    participant C as Client
    participant JG as JwtAuthGuard
    participant TC as TasksController
    participant TS as TasksService
    participant DB as PostgreSQL

    C->>+JG: GET /tasks?page=1&limit=10
    Note over C,JG: Authorization: Bearer <token>
    
    JG->>JG: Validate JWT
    JG->>+TC: findAll(queryDto, user)
    TC->>+TS: findAll({page: 1, limit: 10}, user)
    
    TS->>+DB: findAndCount({where: {userId}})
    Note over DB: ORDER BY createdAt DESC
    Note over DB: SKIP 0, TAKE 10
    DB-->>-TS: [tasks[], total]
    
    TS->>TS: Calculate totalPages
    TS-->>-TC: PaginatedResponse
    TC-->>-JG: response
    JG-->>-C: 200 OK
    Note over C,JG: {data: [...], meta: {total, page, limit, totalPages}}
```

---

## 📐 Class Diagrams (UML)

### Module Structure

```mermaid
classDiagram
    class AppModule {
        +imports: ConfigModule
        +imports: TypeOrmModule
        +imports: AuthModule
        +imports: UsersModule
        +imports: TasksModule
    }

    class AuthModule {
        +imports: UsersModule
        +imports: PassportModule
        +imports: JwtModule
        +controllers: AuthController
        +providers: AuthService
        +providers: JwtStrategy
    }

    class UsersModule {
        +imports: TypeOrmModule
        +providers: UsersService
        +exports: UsersService
    }

    class TasksModule {
        +imports: TypeOrmModule
        +controllers: TasksController
        +providers: TasksService
    }

    AppModule --> AuthModule
    AppModule --> UsersModule
    AppModule --> TasksModule
    AuthModule --> UsersModule
```

### Service Layer Classes

```mermaid
classDiagram
    class AuthService {
        -usersService: UsersService
        -jwtService: JwtService
        -logger: Logger
        +register(dto: RegisterDto) Promise~User~
        +login(dto: LoginDto) Promise~LoginResponse~
        +validateUser(userId: string) Promise~User~
        +getProfile(user: User) User
    }

    class UsersService {
        -usersRepository: Repository~User~
        -logger: Logger
        -BCRYPT_ROUNDS: number
        +create(dto: CreateUserDto) Promise~User~
        +findByEmail(email: string) Promise~User~
        +findById(id: string) Promise~User~
        +findByEmailWithPassword(email: string) Promise~User~
        +findByIdWithPassword(id: string) Promise~User~
    }

    class TasksService {
        -tasksRepository: Repository~Task~
        -logger: Logger
        +create(dto: CreateTaskDto, user: User) Promise~Task~
        +findAll(query: QueryTaskDto, user: User) Promise~PaginatedResponse~
        +findOne(id: string, user: User) Promise~Task~
        +update(id: string, dto: UpdateTaskDto, user: User) Promise~Task~
        +remove(id: string, user: User) Promise~void~
    }

    AuthService --> UsersService : uses
    AuthService --> JwtService : uses
```

### Entity Classes

```mermaid
classDiagram
    class User {
        +id: string
        +email: string
        +password: string
        +name: string
        +tasks: Task[]
        +createdAt: Date
        +updatedAt: Date
        +toJSON() Object
    }

    class Task {
        +id: string
        +title: string
        +description: string
        +status: TaskStatus
        +dueDate: Date
        +userId: string
        +user: User
        +createdAt: Date
        +updatedAt: Date
    }

    class TaskStatus {
        <<enumeration>>
        PENDING
        IN_PROGRESS
        COMPLETED
    }

    User "1" --> "*" Task : owns
    Task --> TaskStatus : has
```

### DTO Classes

```mermaid
classDiagram
    class RegisterDto {
        +email: string
        +password: string
        +name: string
    }

    class LoginDto {
        +email: string
        +password: string
    }

    class CreateTaskDto {
        +title: string
        +description?: string
        +status?: TaskStatus
        +dueDate?: string
    }

    class UpdateTaskDto {
        +title?: string
        +description?: string
        +status?: TaskStatus
        +dueDate?: string
    }

    class QueryTaskDto {
        +page?: number
        +limit?: number
    }

    UpdateTaskDto --|> CreateTaskDto : extends PartialType
```

---

## 📋 Prerequisites

- **Node.js**: 18.x or higher
- **npm**: 9.x or higher
- **Docker**: (Optional) For containerized deployment
- **PostgreSQL**: Supabase or local instance

---

## 🛠️ Installation

### 1. Clone the Repository

```bash
git clone https://github.com/PAMIDIROHIT/nestjs-api-project.git
cd nestjs-api-project
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` with your credentials:

```env
DATABASE_HOST=db.bhctnhxbkmbybdbkeyec.supabase.co
DATABASE_PORT=5432
DATABASE_NAME=postgres
DATABASE_USER=postgres
DATABASE_PASSWORD=your-password-here
JWT_SECRET=your-super-secret-jwt-key-min-32-characters-long
JWT_EXPIRATION=1d
PORT=3000
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000
```

### 4. Run the Application

```bash
# Development mode (with hot reload)
npm run start:dev

# Production mode
npm run build
npm run start:prod
```

---

## 🐳 Docker Deployment

### Using Docker Compose

```bash
# Build and start the container
docker-compose up -d --build

# View logs
docker-compose logs -f api

# Stop the container
docker-compose down
```

### Using Docker Directly

```bash
# Build the image
docker build -t nestjs-api .

# Run the container
docker run -d \
  --name nestjs-api \
  -p 3000:3000 \
  -e DATABASE_HOST=your-host \
  -e DATABASE_PASSWORD=your-password \
  -e JWT_SECRET=your-secret \
  nestjs-api
```

### Docker Architecture

```mermaid
flowchart LR
    subgraph Docker["🐳 Docker Environment"]
        subgraph Build["Build Stage"]
            NODE_BUILD[node:18-alpine]
            NPM_CI[npm ci]
            NEST_BUILD[nest build]
        end
        
        subgraph Production["Production Stage"]
            NODE_PROD[node:18-alpine]
            PROD_DEPS[Production Dependencies]
            DIST[dist/main.js]
            NON_ROOT[Non-root User]
        end
        
        Build --> Production
    end
    
    CLIENT[Client] --> |:3000| Production
    Production --> |SSL| SUPABASE[(Supabase)]
```

---

## 📚 API Documentation

### Base URL
```
http://localhost:3000
```

### Endpoints Summary

| Method | Endpoint | Auth | Description |
|--------|----------|:----:|-------------|
| POST | `/auth/register` | ❌ | Register a new user |
| POST | `/auth/login` | ❌ | Login and get JWT token |
| GET | `/auth/profile` | ✅ | Get current user profile |
| POST | `/tasks` | ✅ | Create a new task |
| GET | `/tasks` | ✅ | Get all tasks (paginated) |
| GET | `/tasks/:id` | ✅ | Get a specific task |
| PATCH | `/tasks/:id` | ✅ | Update a task |
| DELETE | `/tasks/:id` | ✅ | Delete a task |

### Example Requests

#### Register User
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "Password123",
    "name": "John Doe"
  }'
```

#### Login
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "Password123"
  }'
```

#### Create Task
```bash
curl -X POST http://localhost:3000/tasks \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Complete Project",
    "description": "Finish the NestJS API",
    "status": "in-progress",
    "dueDate": "2024-12-31T23:59:59.000Z"
  }'
```

#### Get Tasks (Paginated)
```bash
curl "http://localhost:3000/tasks?page=1&limit=10" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 🧪 Testing

### Run All Tests
```bash
npm test
```

### Run with Coverage
```bash
npm run test:cov
```

### Test Results

| Test Suite | Tests | Status |
|------------|:-----:|:------:|
| AuthService | 9 | ✅ |
| AuthController | 5 | ✅ |
| UsersService | 10 | ✅ |
| TasksService | 19 | ✅ |
| TasksController | 8 | ✅ |
| **Total** | **51** | ✅ |

---

## 📁 Project Structure

```
nestjs-api-project/
├── src/
│   ├── main.ts                    # Application entry point
│   ├── app.module.ts              # Root module
│   ├── auth/                      # Authentication module
│   │   ├── auth.module.ts
│   │   ├── auth.controller.ts
│   │   ├── auth.service.ts
│   │   ├── dto/
│   │   ├── guards/
│   │   ├── strategies/
│   │   └── __tests__/
│   ├── users/                     # Users module
│   │   ├── users.module.ts
│   │   ├── users.service.ts
│   │   ├── entities/
│   │   └── __tests__/
│   ├── tasks/                     # Tasks module
│   │   ├── tasks.module.ts
│   │   ├── tasks.controller.ts
│   │   ├── tasks.service.ts
│   │   ├── entities/
│   │   ├── dto/
│   │   ├── enums/
│   │   └── __tests__/
│   ├── common/                    # Shared utilities
│   │   ├── filters/
│   │   ├── interceptors/
│   │   └── decorators/
│   └── config/                    # Configuration
├── test/                          # E2E tests
├── Dockerfile                     # Docker configuration
├── docker-compose.yml             # Docker Compose
├── .env.example                   # Environment template
├── package.json
├── tsconfig.json
└── README.md
```

---

## 📄 License

MIT License - feel free to use this project for your own purposes.

---

## 👨‍💻 Author

**PAMIDI ROHIT**

- GitHub: [@PAMIDIROHIT](https://github.com/PAMIDIROHIT)

---

Built with ❤️ using NestJS, TypeORM, and PostgreSQL

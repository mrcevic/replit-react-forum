# API Documentation

Base URL: `/api`

The full OpenAPI 3.1 specification is available at [`lib/api-spec/openapi.yaml`](lib/api-spec/openapi.yaml).

---

## Health

### `GET /healthz`

Returns the server health status.

**Response** `200`
```json
{
  "status": "ok"
}
```

---

## Threads

### `GET /threads`

List all threads. Supports optional search and category filtering.

**Query Parameters**

| Name       | Type   | Description                        |
| ---------- | ------ | ---------------------------------- |
| `search`   | string | Filter threads by title (optional) |
| `category` | string | Filter by category name (optional) |

**Response** `200` — Array of `Thread`
```json
[
  {
    "id": 1,
    "title": "Welcome to the Forum!",
    "content": "Introduce yourself here.",
    "author": "Admin",
    "category": "General",
    "replyCount": 2,
    "createdAt": "2026-04-07T12:00:00.000Z",
    "updatedAt": "2026-04-07T12:00:00.000Z"
  }
]
```

### `POST /threads`

Create a new thread.

**Request Body**
```json
{
  "title": "My new thread",
  "content": "Thread body text",
  "author": "JohnDoe",
  "category": "General"
}
```

All fields are required.

**Response** `201` — `Thread`

### `GET /threads/{id}`

Get a single thread by ID, including its replies.

**Path Parameters**

| Name | Type    | Description |
| ---- | ------- | ----------- |
| `id` | integer | Thread ID   |

**Response** `200` — `ThreadDetail`
```json
{
  "id": 1,
  "title": "Welcome to the Forum!",
  "content": "Introduce yourself here.",
  "author": "Admin",
  "category": "General",
  "replyCount": 2,
  "createdAt": "2026-04-07T12:00:00.000Z",
  "updatedAt": "2026-04-07T12:00:00.000Z",
  "replies": [
    {
      "id": 1,
      "threadId": 1,
      "content": "Hello!",
      "author": "User1",
      "createdAt": "2026-04-07T13:00:00.000Z"
    }
  ]
}
```

**Response** `404` — Thread not found

---

## Replies

### `POST /threads/{id}/replies`

Add a reply to a thread.

**Path Parameters**

| Name | Type    | Description |
| ---- | ------- | ----------- |
| `id` | integer | Thread ID   |

**Request Body**
```json
{
  "content": "This is my reply",
  "author": "JaneDoe"
}
```

All fields are required.

**Response** `201` — `Reply`

---

## Forum

### `GET /forum/stats`

Get aggregate forum statistics.

**Response** `200`
```json
{
  "totalThreads": 10,
  "totalReplies": 42,
  "activeToday": 3,
  "topCategories": [
    { "category": "General", "count": 5 },
    { "category": "Programming", "count": 3 }
  ]
}
```

### `GET /forum/recent-activity`

Get a list of recent activity items (new threads and replies).

**Response** `200` — Array of `ActivityItem`
```json
[
  {
    "id": 1,
    "type": "thread",
    "title": "Welcome to the Forum!",
    "author": "Admin",
    "threadId": 1,
    "createdAt": "2026-04-07T12:00:00.000Z"
  }
]
```

### `GET /categories`

List all categories with their thread counts.

**Response** `200` — Array of `Category`
```json
[
  { "name": "General", "threadCount": 5 },
  { "name": "Programming", "threadCount": 3 }
]
```

---

## Admin

All admin endpoints are under the `/admin` prefix.

### `GET /admin/categories`

List all categories with full details (ID, description, timestamps).

**Response** `200` — Array of `AdminCategory`
```json
[
  {
    "id": 1,
    "name": "General",
    "description": "General discussion and community topics",
    "threadCount": 5,
    "createdAt": "2026-04-03T10:00:00.000Z"
  }
]
```

### `POST /admin/categories`

Create a new category.

**Request Body**
```json
{
  "name": "Announcements",
  "description": "Official announcements"
}
```

`name` is required. `description` is optional.

**Response** `201` — `AdminCategory`

**Response** `409` — Category with that name already exists

### `PATCH /admin/categories/{id}`

Update a category.

**Path Parameters**

| Name | Type    | Description |
| ---- | ------- | ----------- |
| `id` | integer | Category ID |

**Request Body** — all fields optional
```json
{
  "name": "Updated Name",
  "description": "Updated description"
}
```

**Response** `200` — `AdminCategory`

**Response** `404` — Category not found

### `DELETE /admin/categories/{id}`

Delete a category.

**Path Parameters**

| Name | Type    | Description |
| ---- | ------- | ----------- |
| `id` | integer | Category ID |

**Response** `204` — No content

**Response** `404` — Category not found

### `GET /admin/threads`

List all threads for admin management.

**Response** `200` — Array of `Thread`

### `PATCH /admin/threads/{id}`

Update a thread's title, content, or category.

**Path Parameters**

| Name | Type    | Description |
| ---- | ------- | ----------- |
| `id` | integer | Thread ID   |

**Request Body** — all fields optional
```json
{
  "title": "Updated title",
  "content": "Updated content",
  "category": "Programming"
}
```

**Response** `200` — `Thread`

**Response** `404` — Thread not found

### `DELETE /threads/{id}`

Delete a thread and all its replies (cascade).

**Path Parameters**

| Name | Type    | Description |
| ---- | ------- | ----------- |
| `id` | integer | Thread ID   |

**Response** `204` — No content

**Response** `404` — Thread not found

### `DELETE /replies/{id}`

Delete a single reply.

**Path Parameters**

| Name | Type    | Description |
| ---- | ------- | ----------- |
| `id` | integer | Reply ID    |

**Response** `204` — No content

**Response** `404` — Reply not found

---

## Data Models

### Thread

| Field      | Type     | Description                |
| ---------- | -------- | -------------------------- |
| id         | integer  | Unique identifier          |
| title      | string   | Thread title               |
| content    | string   | Thread body                |
| author     | string   | Author name                |
| category   | string   | Category name              |
| replyCount | integer  | Number of replies          |
| createdAt  | datetime | ISO 8601 creation time     |
| updatedAt  | datetime | ISO 8601 last update time  |

### ThreadDetail

Same as `Thread`, plus:

| Field   | Type    | Description       |
| ------- | ------- | ----------------- |
| replies | Reply[] | Array of replies  |

### Reply

| Field     | Type     | Description            |
| --------- | -------- | ---------------------- |
| id        | integer  | Unique identifier      |
| threadId  | integer  | Parent thread ID       |
| content   | string   | Reply body             |
| author    | string   | Author name            |
| createdAt | datetime | ISO 8601 creation time |

### Category

| Field       | Type    | Description        |
| ----------- | ------- | ------------------ |
| name        | string  | Category name      |
| threadCount | integer | Number of threads  |

### AdminCategory

| Field       | Type     | Description            |
| ----------- | -------- | ---------------------- |
| id          | integer  | Unique identifier      |
| name        | string   | Category name          |
| description | string   | Category description   |
| threadCount | integer  | Number of threads      |
| createdAt   | datetime | ISO 8601 creation time |

### ForumStats

| Field         | Type            | Description             |
| ------------- | --------------- | ----------------------- |
| totalThreads  | integer         | Total thread count      |
| totalReplies  | integer         | Total reply count       |
| activeToday   | integer         | Threads active today    |
| topCategories | CategoryCount[] | Top categories by count |

### ActivityItem

| Field     | Type     | Description                   |
| --------- | -------- | ----------------------------- |
| id        | integer  | Unique identifier             |
| type      | string   | "thread" or "reply"           |
| title     | string   | Thread title or reply excerpt  |
| author    | string   | Author name                   |
| threadId  | integer  | Associated thread ID          |
| createdAt | datetime | ISO 8601 creation time        |

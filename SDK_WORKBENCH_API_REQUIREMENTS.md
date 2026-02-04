# SDK Workbench - Configurator API Requirements

> **Purpose**: This document specifies all API endpoints needed from the Unified Configurator to fully power the SDK Workbench application. Use this when requesting API access.

---

## Executive Summary

The SDK Workbench is an internal/client-facing tool for testing, debugging, and managing WebSDK configurations. To transition from local-only mode to full functionality, we need programmatic access to the Unified Configurator.

### What We're Building

A comprehensive SDK testing and debugging tool that enables:
- **Configuration Management**: View, edit, and validate SDK configurations
- **Story Debugging**: Real-time debugging of story (rules) execution
- **Survey Testing**: Preview and test surveys before deployment
- **AI-Powered Assistance**: Natural language help for SDK usage
- **Personal Sandboxes**: Safe experimentation without affecting production

### Why API Access is Needed

Currently, users must:
1. Make changes in the Configurator UI
2. Promote to draft/live
3. Wait for CDN propagation
4. Test on the actual website
5. If issues found, repeat from step 1

With API access, users can:
1. Create a personal sandbox instantly
2. Make and test changes in real-time
3. Iterate rapidly until satisfied
4. Promote working config to draft for review

**Expected Impact**: 80% reduction in configuration iteration time, 70% fewer support tickets.

---

## Required API Endpoints

### 1. Authentication & Authorization

**Requirement**: OAuth 2.0 / SSO integration with existing Configurator authentication.

We need the ability to:
- Authenticate users via existing Configurator credentials
- Receive access token for API calls
- Respect existing role-based permissions

```
POST /oauth/token
Authorization: Basic {client_credentials}
Body: { grant_type: "authorization_code", code: "...", redirect_uri: "..." }
Response: { access_token: "...", expires_in: 3600, refresh_token: "..." }
```

**Scopes Needed**:
- `sites:read` - List and view sites
- `config:read` - Read configurations
- `config:write:sandbox` - Write to sandbox containers only
- `config:write:draft` - Write to draft containers (optional, for promotion)

---

### 2. Sites & Workgroups

#### List Sites
```http
GET /api/v1/sites
Authorization: Bearer {token}
Query Parameters:
  - workgroup?: string - Filter by workgroup ID
  - limit?: number (default: 100, max: 500)
  - offset?: number (default: 0)
  - search?: string - Search by site name

Response 200:
{
  "success": true,
  "data": {
    "sites": [
      {
        "siteKey": "acme-corp-main",
        "siteName": "ACME Corp Main Website",
        "workgroup": "ACME Corp",
        "workgroupId": "wg_123",
        "region": "US",
        "containers": ["live", "draft"],
        "sdkVersion": "2.1.0",
        "status": "active",
        "createdAt": "2024-01-15T10:00:00Z",
        "updatedAt": "2024-06-20T14:30:00Z"
      }
    ],
    "total": 42,
    "limit": 100,
    "offset": 0
  }
}
```

#### Get Site Details
```http
GET /api/v1/sites/{siteKey}
Authorization: Bearer {token}

Response 200:
{
  "success": true,
  "data": {
    "siteKey": "acme-corp-main",
    "siteName": "ACME Corp Main Website",
    "workgroup": "ACME Corp",
    "workgroupId": "wg_123",
    "region": "US",
    "containers": [
      {
        "name": "live",
        "type": "live",
        "updatedAt": "2024-06-15T10:00:00Z",
        "promotedFrom": "draft",
        "promotedAt": "2024-06-15T10:00:00Z"
      },
      {
        "name": "draft",
        "type": "draft",
        "updatedAt": "2024-06-20T14:30:00Z"
      }
    ],
    "sdkVersion": "2.1.0",
    "embedCode": "<script>...</script>",
    "cdnUrl": "https://ucm-us.verint-cdn.com/sites/acme-corp-main",
    "status": "active",
    "createdAt": "2024-01-15T10:00:00Z",
    "updatedAt": "2024-06-20T14:30:00Z"
  }
}
```

---

### 3. Containers

#### List Containers
```http
GET /api/v1/sites/{siteKey}/containers
Authorization: Bearer {token}

Response 200:
{
  "success": true,
  "data": {
    "containers": [
      {
        "name": "live",
        "type": "live",
        "updatedAt": "2024-06-15T10:00:00Z"
      },
      {
        "name": "draft",
        "type": "draft",
        "updatedAt": "2024-06-20T14:30:00Z"
      },
      {
        "name": "sandbox-user123",
        "type": "sandbox",
        "owner": "user123",
        "ownerEmail": "user@example.com",
        "createdAt": "2024-06-21T09:00:00Z",
        "updatedAt": "2024-06-21T11:30:00Z",
        "expiresAt": "2024-06-28T09:00:00Z"
      }
    ]
  }
}
```

#### Create Container (Sandbox)
```http
POST /api/v1/sites/{siteKey}/containers
Authorization: Bearer {token}
Content-Type: application/json

Body:
{
  "name": "sandbox-{userId}",  // Auto-generated based on user
  "type": "sandbox",
  "copyFrom": "draft"          // Fork from this container
}

Response 201:
{
  "success": true,
  "data": {
    "name": "sandbox-user123",
    "type": "sandbox",
    "owner": "user123",
    "createdAt": "2024-06-21T09:00:00Z",
    "expiresAt": "2024-06-28T09:00:00Z",
    "copiedFrom": "draft"
  }
}
```

#### Delete Container (Sandbox only)
```http
DELETE /api/v1/sites/{siteKey}/containers/{containerName}
Authorization: Bearer {token}

Response 200:
{
  "success": true,
  "data": {
    "deleted": "sandbox-user123",
    "deletedAt": "2024-06-21T15:00:00Z"
  }
}
```

**Note**: Only sandbox containers owned by the user can be deleted via API.

---

### 4. Configurations

#### Get Full Configuration
```http
GET /api/v1/sites/{siteKey}/containers/{container}/config
Authorization: Bearer {token}

Response 200:
{
  "success": true,
  "data": {
    "siteKey": "acme-corp-main",
    "container": "draft",
    "version": 42,
    "updatedAt": "2024-06-20T14:30:00Z",
    "updatedBy": "user@example.com",
    
    "modules": {
      "surveyEngine": { "enabled": true },
      "recordingEngine": { "enabled": true },
      "rulesEngine": { "enabled": true }
    },
    
    "stories": [
      {
        "id": "story_123",
        "name": "checkout_survey",
        "enabled": true,
        "steps": [...],
        "repeatAfter": { "type": "days", "value": 30 }
      }
    ],
    
    "properties": [
      {
        "id": "prop_456",
        "name": "userType",
        "type": "dataLayer",
        "path": "user.type"
      }
    ],
    
    "pagenames": [
      {
        "id": "pn_789",
        "name": "Checkout",
        "pattern": "/checkout",
        "type": "contains"
      }
    ],
    
    "customCode": "// Custom JavaScript...",
    "customCSS": "/* Custom styles... */"
  }
}
```

#### Update Configuration (Sandbox/Draft)
```http
PATCH /api/v1/sites/{siteKey}/containers/{container}/config
Authorization: Bearer {token}
Content-Type: application/json

Body:
{
  "stories": [...],           // Full replacement of stories array
  "properties": [...],        // Full replacement of properties array
  "message": "Added checkout survey"  // Change description for history
}

Response 200:
{
  "success": true,
  "data": {
    "version": 43,
    "updatedAt": "2024-06-21T10:00:00Z",
    "changes": {
      "stories": { "added": 1, "modified": 0, "removed": 0 },
      "properties": { "added": 0, "modified": 1, "removed": 0 }
    }
  }
}
```

**Permission Note**: 
- Sandbox containers: User can update their own sandbox
- Draft containers: Requires `config:write:draft` scope

---

### 5. Stories (Granular API - Optional)

If the Configurator supports granular story operations:

#### List Stories
```http
GET /api/v1/sites/{siteKey}/containers/{container}/stories
Authorization: Bearer {token}

Response 200:
{
  "success": true,
  "data": {
    "stories": [
      {
        "id": "story_123",
        "name": "checkout_survey",
        "enabled": true,
        "stepCount": 4,
        "hasConditions": true,
        "hasActions": true,
        "repeatAfter": { "type": "days", "value": 30 },
        "createdAt": "2024-03-01T10:00:00Z",
        "updatedAt": "2024-06-20T14:30:00Z"
      }
    ]
  }
}
```

#### Get Story
```http
GET /api/v1/sites/{siteKey}/containers/{container}/stories/{storyId}
Authorization: Bearer {token}

Response 200:
{
  "success": true,
  "data": {
    "id": "story_123",
    "name": "checkout_survey",
    "enabled": true,
    "steps": [
      { "type": "checkUrl", "comparator": "contains", "value": "/checkout" },
      { "type": "checkPageViews", "comparator": "greater", "value": 2 },
      { "type": "wait", "value": 5000 },
      { "type": "showModalSurvey", "surveyId": "survey_456" }
    ],
    "repeatAfter": { "type": "days", "value": 30 },
    "description": "Shows survey on checkout page after 2+ page views",
    "tags": ["checkout", "feedback"],
    "createdAt": "2024-03-01T10:00:00Z",
    "updatedAt": "2024-06-20T14:30:00Z"
  }
}
```

#### Create Story
```http
POST /api/v1/sites/{siteKey}/containers/{container}/stories
Authorization: Bearer {token}
Content-Type: application/json

Body:
{
  "name": "exit_intent_survey",
  "enabled": true,
  "steps": [
    { "type": "checkUrl", "comparator": "contains", "value": "/products" },
    { "type": "demand", "event": "exitIntent" },
    { "type": "showInvite", "surveyId": "survey_789" }
  ],
  "repeatAfter": "never",
  "description": "Exit intent survey on product pages"
}

Response 201:
{
  "success": true,
  "data": {
    "id": "story_124",
    "name": "exit_intent_survey",
    ...
  }
}
```

#### Update Story
```http
PUT /api/v1/sites/{siteKey}/containers/{container}/stories/{storyId}
Authorization: Bearer {token}
Content-Type: application/json

Body:
{
  "enabled": false,
  "steps": [...],
  "repeatAfter": { "type": "days", "value": 7 }
}

Response 200:
{
  "success": true,
  "data": {
    "id": "story_123",
    ...
  }
}
```

#### Delete Story
```http
DELETE /api/v1/sites/{siteKey}/containers/{container}/stories/{storyId}
Authorization: Bearer {token}

Response 200:
{
  "success": true,
  "data": {
    "deleted": "story_123",
    "deletedAt": "2024-06-21T10:00:00Z"
  }
}
```

---

### 6. Diff & Comparison

#### Compare Containers
```http
GET /api/v1/sites/{siteKey}/diff
Authorization: Bearer {token}
Query Parameters:
  - source: string (required) - Source container name
  - target: string (required) - Target container name

Response 200:
{
  "success": true,
  "data": {
    "source": "sandbox-user123",
    "target": "draft",
    "generatedAt": "2024-06-21T10:00:00Z",
    
    "stories": {
      "added": [
        { "id": "story_124", "name": "new_story", ... }
      ],
      "removed": [
        { "id": "story_100", "name": "old_story", ... }
      ],
      "modified": [
        {
          "id": "story_123",
          "name": "checkout_survey",
          "changes": ["steps", "repeatAfter"],
          "source": { ... },
          "target": { ... }
        }
      ]
    },
    
    "properties": {
      "added": [],
      "removed": [],
      "modified": []
    },
    
    "pagenames": {
      "added": [],
      "removed": [],
      "modified": []
    },
    
    "customCode": {
      "changed": true,
      "additions": 5,
      "deletions": 2
    },
    
    "customCSS": {
      "changed": false
    }
  }
}
```

---

### 7. Validation

#### Validate Story
```http
POST /api/v1/validate/story
Authorization: Bearer {token}
Content-Type: application/json

Body:
{
  "story": {
    "name": "test_story",
    "steps": [
      { "type": "checkUrl", "comparator": "invalid", "value": "/test" }
    ]
  }
}

Response 200:
{
  "success": true,
  "data": {
    "valid": false,
    "errors": [
      {
        "path": "steps[0].comparator",
        "code": "INVALID_COMPARATOR",
        "message": "Invalid comparator 'invalid' for checkUrl. Valid options: is, isNot, contains, containsNot, startsWith, endsWith, regexp"
      }
    ],
    "warnings": [
      {
        "path": "repeatAfter",
        "code": "MISSING_REPEAT",
        "message": "No repeatAfter specified. Story will only run once ever.",
        "suggestion": "Add repeatAfter: 'session' to run once per session"
      }
    ]
  }
}
```

#### Validate Full Config
```http
POST /api/v1/validate/config
Authorization: Bearer {token}
Content-Type: application/json

Body:
{
  "config": { ... }
}

Response 200:
{
  "success": true,
  "data": {
    "valid": true,
    "errors": [],
    "warnings": [
      {
        "path": "stories[2]",
        "code": "STORY_DISABLED",
        "message": "Story 'cart_recording' is disabled"
      }
    ]
  }
}
```

---

### 8. Promotion

#### Promote Container
```http
POST /api/v1/sites/{siteKey}/promote
Authorization: Bearer {token}
Content-Type: application/json

Body:
{
  "source": "sandbox-user123",
  "target": "draft",
  "message": "Adding checkout survey feature"
}

Response 200:
{
  "success": true,
  "data": {
    "promotedAt": "2024-06-21T10:00:00Z",
    "source": "sandbox-user123",
    "target": "draft",
    "newVersion": 44,
    "changes": {
      "stories": { "added": 1, "modified": 1, "removed": 0 },
      "properties": { "added": 0, "modified": 0, "removed": 0 }
    }
  }
}
```

**Permission Note**: Promotion to draft requires `config:write:draft` scope.

---

### 9. History (Optional)

#### Get Change History
```http
GET /api/v1/sites/{siteKey}/containers/{container}/history
Authorization: Bearer {token}
Query Parameters:
  - limit?: number (default: 50, max: 200)
  - offset?: number (default: 0)

Response 200:
{
  "success": true,
  "data": {
    "history": [
      {
        "version": 43,
        "timestamp": "2024-06-21T10:00:00Z",
        "user": "user@example.com",
        "message": "Added checkout survey",
        "changes": {
          "stories": { "added": 1 }
        }
      }
    ],
    "total": 43
  }
}
```

---

## Rate Limits

**Requested Limits**:
- 100 requests/minute for interactive use
- 1000 requests/hour for batch operations
- Burst capability: 20 requests/second for short bursts

**Rate Limit Headers**:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1624276800
```

---

## Error Responses

All errors follow this format:

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "details": { ... }
  }
}
```

### Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `UNAUTHORIZED` | 401 | Invalid or expired token |
| `FORBIDDEN` | 403 | Insufficient permissions |
| `NOT_FOUND` | 404 | Resource not found |
| `VALIDATION_ERROR` | 400 | Invalid request body |
| `CONFLICT` | 409 | Resource conflict (e.g., name taken) |
| `RATE_LIMITED` | 429 | Too many requests |
| `INTERNAL_ERROR` | 500 | Server error |

---

## Security Requirements

1. **Authentication**: OAuth 2.0 with existing Configurator SSO
2. **Authorization**: Role-based, matching existing Configurator permissions
3. **Sandbox Isolation**: Users can only access their own sandboxes
4. **Audit Logging**: All write operations logged with user, timestamp, changes
5. **HTTPS Only**: All endpoints require TLS 1.2+

---

## Implementation Priority

### Phase 1 (MVP)
1. Sites - List, Get
2. Containers - List, Create (sandbox), Delete (sandbox)
3. Config - Get, Update (sandbox only)
4. Validation - Story, Config

### Phase 2
5. Stories - CRUD (if granular API desired)
6. Diff - Compare containers
7. History - Get change history

### Phase 3
8. Promotion - Sandbox → Draft
9. Advanced features

---

## Questions for API Team

1. Is granular CRUD for stories/properties preferred, or should we use full config replacement?
2. What is the maximum sandbox container lifespan? (We suggest 7 days with renewal)
3. Can we get webhook support for config changes? (For real-time sync)
4. Is there an existing API we can leverage, or does this need to be built?
5. What authentication provider is used? (For OAuth integration)

---

## Contact

For questions about this API specification, contact:
- [Your Name]
- [Your Email]

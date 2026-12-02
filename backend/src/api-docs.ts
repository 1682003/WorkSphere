export const openApiSpec = {
  openapi: "3.0.3",
  info: {
    title: "WorkSphere REST API",
    version: "1.0.0",
    description: `
WorkSphere project management API.

Authentication:
Use the worksphere_session JWT cookie.
Supported roles: platform_admin, organization_owner, project_manager, member.

Common responses:
400 Invalid input
401 Authentication required or invalid token
403 Insufficient permissions
404 Resource not found
409 Version conflict
429 Rate limit exceeded
500 Internal server error

Rate limits:
Default 300 requests per 15 minutes per IP.
Responses include standard rate-limit headers.

Pagination:
List notifications using page and limit.
Default page=1, limit=20. Maximum limit=100.
`,
  },
  servers: [
    { url: "http://localhost:4000", description: "Local backend" }
  ],
  tags: [
    { name: "Health" },
    { name: "Authentication" },
    { name: "Organizations" },
    { name: "Projects" },
    { name: "Tasks" },
    { name: "Milestones" },
    { name: "Teams" },
    { name: "Comments and Activity" },
    { name: "Notifications" },
    { name: "Invitations" },
    { name: "Integrations" },
    { name: "Webhooks" },
    { name: "Jobs" }
  ],
  components: {
    securitySchemes: {
      cookieAuth: {
        type: "apiKey",
        in: "cookie",
        name: "worksphere_session",
        description: "JWT session cookie using HS256."
      }
    },
    schemas: {
      Error: {
        type: "object",
        properties: {
          success: { type: "boolean", example: false },
          message: { type: "string", example: "Invalid request data." }
        }
      },
      Success: {
        type: "object",
        properties: {
          success: { type: "boolean", example: true },
          data: { type: "object" }
        }
      },
      Project: {
        type: "object",
        properties: {
          id: { type: "integer" },
          name: { type: "string", example: "Website Redesign" },
          description: { type: "string" },
          priority: { type: "string", enum: ["low", "medium", "high"] }
        }
      },
      Pagination: {
        type: "object",
        properties: {
          page: { type: "integer", example: 1 },
          limit: { type: "integer", example: 20 },
          total: { type: "integer", example: 45 },
          totalPages: { type: "integer", example: 3 }
        }
      }
    },
    responses: {
      Unauthorized: {
        description: "Authentication required or invalid session.",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/Error" }
          }
        }
      },
      Forbidden: {
        description: "Insufficient permissions.",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/Error" }
          }
        }
      },
      RateLimited: {
        description: "Too many requests. Retry after the rate-limit window."
      }
    }
  },
  paths: {
    "/api/v1/health": {
      get: {
        tags: ["Health"],
        summary: "API health check",
        responses: { "200": { description: "API is running." } }
      }
    },
    "/api/v1/auth/me": {
      get: {
        tags: ["Authentication"],
        summary: "Get authenticated user",
        security: [{ cookieAuth: [] }],
        responses: {
          "200": { description: "Authenticated user details." },
          "401": { $ref: "#/components/responses/Unauthorized" }
        }
      }
    },
    "/api/v1/organizations": {
      get: {
        tags: ["Organizations"],
        summary: "List accessible organizations",
        security: [{ cookieAuth: [] }],
        responses: { "200": { description: "Organization list." } }
      },
      post: {
        tags: ["Organizations"],
        summary: "Create an organization",
        security: [{ cookieAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name"],
                properties: {
                  name: { type: "string", minLength: 2, maxLength: 100 },
                  description: { type: "string", maxLength: 500 }
                }
              },
              example: { name: "Engineering", description: "Engineering team" }
            }
          }
        },
        responses: {
          "201": { description: "Organization created." },
          "400": { description: "Validation failed." },
          "403": { $ref: "#/components/responses/Forbidden" }
        }
      }
    },
    "/api/v1/invitations/{organizationId}": {
      parameters: [{
        name: "organizationId", in: "path", required: true,
        schema: { type: "integer", minimum: 1 }
      }],
      get: {
        tags: ["Invitations"],
        summary: "List organization invitations",
        security: [{ cookieAuth: [] }],
        responses: { "200": { description: "Invitation list." } }
      },
      post: {
        tags: ["Invitations"],
        summary: "Create organization invitation",
        security: [{ cookieAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "role"],
                properties: {
                  email: { type: "string", format: "email" },
                  role: { type: "string", enum: ["project_manager", "member"] }
                }
              },
              example: { email: "member@example.com", role: "member" }
            }
          }
        },
        responses: {
          "201": { description: "Invitation created." },
          "400": { description: "Invalid invitation." },
          "403": { $ref: "#/components/responses/Forbidden" }
        }
      }
    },
    "/api/v1/invitations/accept": {
      post: {
        tags: ["Invitations"],
        summary: "Accept an invitation",
        security: [{ cookieAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["token"],
                properties: { token: { type: "string" } }
              }
            }
          }
        },
        responses: {
          "200": { description: "Invitation accepted." },
          "403": { description: "Invitation email mismatch." }
        }
      }
    },
    "/api/v1/projects/organizations/{organizationId}": {
      parameters: [{
        name: "organizationId", in: "path", required: true,
        schema: { type: "integer", minimum: 1 }
      }],
      get: {
        tags: ["Projects"],
        summary: "List organization projects",
        security: [{ cookieAuth: [] }],
        responses: { "200": { description: "Project list." } }
      },
      post: {
        tags: ["Projects"],
        summary: "Create a project",
        security: [{ cookieAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name"],
                properties: {
                  name: { type: "string", minLength: 2, maxLength: 120 },
                  description: { type: "string", maxLength: 1000 },
                  priority: { type: "string", enum: ["low", "medium", "high"] }
                }
              },
              example: {
                name: "Website Redesign",
                description: "Redesign company website",
                priority: "high"
              }
            }
          }
        },
        responses: {
          "201": { description: "Project created." },
          "400": { description: "Validation failed." },
          "403": { $ref: "#/components/responses/Forbidden" }
        }
      }
    },
    "/api/v1/projects/{projectId}": {
      parameters: [{
        name: "projectId", in: "path", required: true,
        schema: { type: "integer", minimum: 1 }
      }],
      patch: {
        tags: ["Projects"],
        summary: "Update project using optimistic version control",
        security: [{ cookieAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["expectedVersion"],
                properties: {
                  name: { type: "string" },
                  description: { type: "string" },
                  priority: { type: "string", enum: ["low", "medium", "high"] },
                  expectedVersion: { type: "integer", minimum: 1 }
                }
              },
              example: { name: "Updated website", expectedVersion: 1 }
            }
          }
        },
        responses: {
          "200": { description: "Project updated." },
          "409": { description: "Version conflict." }
        }
      },
      delete: {
        tags: ["Projects"],
        summary: "Delete project",
        security: [{ cookieAuth: [] }],
        responses: { "200": { description: "Project deleted." } }
      }
    },
    "/api/v1/projects/{projectId}/tasks": {
      parameters: [{
        name: "projectId", in: "path", required: true,
        schema: { type: "integer", minimum: 1 }
      }],
      get: {
        tags: ["Tasks"],
        summary: "List project tasks",
        security: [{ cookieAuth: [] }],
        responses: { "200": { description: "Task list." } }
      },
      post: {
        tags: ["Tasks"],
        summary: "Create project task",
        security: [{ cookieAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["title"],
                properties: {
                  title: { type: "string", minLength: 2, maxLength: 200 },
                  description: { type: "string" },
                  assignedTo: { type: "string", format: "email" },
                  priority: { type: "string", enum: ["low", "medium", "high"] },
                  milestoneId: { type: "integer" },
                  dueDate: { type: "string", format: "date" }
                }
              },
              example: { title: "Build login page", priority: "high" }
            }
          }
        },
        responses: {
          "201": { description: "Task created." },
          "400": { description: "Invalid task or assignee." }
        }
      }
    },
    "/api/v1/projects/{projectId}/tasks/{taskId}/status": {
      patch: {
        tags: ["Tasks"],
        summary: "Update task status",
        security: [{ cookieAuth: [] }],
        parameters: [
          { name: "projectId", in: "path", required: true, schema: { type: "integer" } },
          { name: "taskId", in: "path", required: true, schema: { type: "integer" } }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["status"],
                properties: {
                  status: { type: "string", enum: ["todo", "in_progress", "completed"] }
                }
              },
              example: { status: "completed" }
            }
          }
        },
        responses: {
          "200": { description: "Task updated." },
          "403": { $ref: "#/components/responses/Forbidden" }
        }
      }
    },
    "/api/v1/projects/{projectId}/milestones": {
      parameters: [{
        name: "projectId", in: "path", required: true,
        schema: { type: "integer", minimum: 1 }
      }],
      get: {
        tags: ["Milestones"],
        summary: "List project milestones",
        security: [{ cookieAuth: [] }],
        responses: { "200": { description: "Milestone list." } }
      },
      post: {
        tags: ["Milestones"],
        summary: "Create milestone",
        security: [{ cookieAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name"],
                properties: {
                  name: { type: "string", minLength: 2, maxLength: 120 },
                  description: { type: "string" },
                  dueDate: { type: "string", format: "date" },
                  status: { type: "string", enum: ["pending", "in_progress", "completed"] }
                }
              }
            }
          }
        },
        responses: { "201": { description: "Milestone created." } }
      }
    },
    "/api/v1/projects/{projectId}/milestones/{milestoneId}": {
      parameters: [
        { name: "projectId", in: "path", required: true, schema: { type: "integer", minimum: 1 } },
        { name: "milestoneId", in: "path", required: true, schema: { type: "integer", minimum: 1 } }
      ],
      patch: {
        tags: ["Milestones"],
        summary: "Update a project milestone",
        security: [{ cookieAuth: [] }],
        requestBody: {
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  name: { type: "string", minLength: 2, maxLength: 120 },
                  description: { type: "string" },
                  dueDate: { type: "string", format: "date" },
                  status: { type: "string", enum: ["pending", "in_progress", "completed"] }
                }
              }
            }
          }
        },
        responses: {
          "200": { description: "Milestone updated." },
          "400": { description: "Invalid milestone data." },
          "403": { $ref: "#/components/responses/Forbidden" },
          "404": { description: "Milestone not found." }
        }
      },
      delete: {
        tags: ["Milestones"],
        summary: "Delete a project milestone",
        security: [{ cookieAuth: [] }],
        responses: {
          "200": { description: "Milestone deleted." },
          "403": { $ref: "#/components/responses/Forbidden" },
          "404": { description: "Milestone not found." }
        }
      }
    },    "/api/v1/projects/{projectId}/comments": {
      parameters: [{
        name: "projectId", in: "path", required: true,
        schema: { type: "integer", minimum: 1 }
      }],
      get: {
        tags: ["Comments and Activity"],
        summary: "List project comments",
        security: [{ cookieAuth: [] }],
        responses: { "200": { description: "Comment list." } }
      },
      post: {
        tags: ["Comments and Activity"],
        summary: "Create project comment",
        security: [{ cookieAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["content"],
                properties: {
                  content: { type: "string", minLength: 1, maxLength: 2000 },
                  taskId: { type: "integer", minimum: 1 }
                }
              },
              example: { content: "The design is ready for review." }
            }
          }
        },
        responses: { "201": { description: "Comment created." } }
      }
    },
    "/api/v1/projects/{projectId}/activity": {
      get: {
        tags: ["Comments and Activity"],
        summary: "List project activity",
        security: [{ cookieAuth: [] }],
        parameters: [{
          name: "projectId", in: "path", required: true,
          schema: { type: "integer" }
        }],
        responses: { "200": { description: "Activity list." } }
      }
    },
    "/api/v1/teams/organizations/{organizationId}": {
      parameters: [{
        name: "organizationId", in: "path", required: true,
        schema: { type: "integer" }
      }],
      get: {
        tags: ["Teams"],
        summary: "List organization teams",
        security: [{ cookieAuth: [] }],
        responses: { "200": { description: "Team list." } }
      },
      post: {
        tags: ["Teams"],
        summary: "Create team",
        security: [{ cookieAuth: [] }],
        responses: { "201": { description: "Team created." } }
      }
    },
    "/api/v1/teams/{teamId}/members": {
      parameters: [{
        name: "teamId", in: "path", required: true,
        schema: { type: "integer" }
      }],
      get: {
        tags: ["Teams"],
        summary: "List team members",
        security: [{ cookieAuth: [] }],
        responses: { "200": { description: "Team members." } }
      },
      post: {
        tags: ["Teams"],
        summary: "Add team member",
        security: [{ cookieAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email"],
                properties: { email: { type: "string", format: "email" } }
              }
            }
          }
        },
        responses: { "201": { description: "Member added." } }
      }
    },
    "/api/v1/notifications": {
      get: {
        tags: ["Notifications"],
        summary: "List notifications with pagination",
        security: [{ cookieAuth: [] }],
        parameters: [
          {
            name: "page", in: "query",
            schema: { type: "integer", minimum: 1, default: 1 }
          },
          {
            name: "limit", in: "query",
            schema: { type: "integer", minimum: 1, maximum: 100, default: 20 }
          }
        ],
        responses: {
          "200": {
            description: "Notifications and pagination metadata.",
            content: {
              "application/json": {
                example: {
                  success: true,
                  data: [],
                  pagination: { page: 1, limit: 20, total: 45, totalPages: 3 }
                }
              }
            }
          },
          "400": { description: "Invalid pagination parameters." }
        }
      }
    },
    "/api/v1/notifications/{id}/read": {
      patch: {
        tags: ["Notifications"],
        summary: "Mark notification as read",
        security: [{ cookieAuth: [] }],
        parameters: [{
          name: "id", in: "path", required: true,
          schema: { type: "integer" }
        }],
        responses: {
          "200": { description: "Notification marked as read." },
          "404": { description: "Notification not found." }
        }
      }
    },
    "/api/v1/integrations/email": {
      post: {
        tags: ["Integrations"],
        summary: "Send email through configured provider",
        security: [{ cookieAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["to", "subject", "html"],
                properties: {
                  to: { type: "string", format: "email" },
                  subject: { type: "string", maxLength: 200 },
                  html: { type: "string", maxLength: 20000 }
                }
              }
            }
          }
        },
        responses: {
          "200": { description: "Email sent." },
          "400": { description: "Invalid email input." },
          "502": { description: "Email provider failed." }
        }
      }
    },
    "/api/v1/integrations/storage": {
      post: {
        tags: ["Integrations"],
        summary: "Upload a file",
        security: [{ cookieAuth: [] }],
        parameters: [{
          name: "X-File-Name", in: "header", required: true,
          schema: { type: "string", maxLength: 255 }
        }],
        requestBody: {
          required: true,
          content: {
            "application/octet-stream": { schema: { type: "string", format: "binary" } },
            "image/*": { schema: { type: "string", format: "binary" } }
          }
        },
        responses: {
          "201": { description: "File uploaded." },
          "415": { description: "Unsupported content type." },
          "502": { description: "Storage provider failed." }
        }
      }
    },
    "/api/v1/integrations/storage/{id}/download": {
      get: {
        tags: ["Integrations"],
        summary: "Generate file download URL",
        security: [{ cookieAuth: [] }],
        parameters: [{
          name: "id", in: "path", required: true,
          schema: { type: "integer" }
        }],
        responses: {
          "200": { description: "Temporary download URL." },
          "404": { description: "File not found or not owned by user." }
        }
      }
    },
    "/api/v1/inbound-webhooks/{provider}": {
      post: {
        tags: ["Webhooks"],
        summary: "Receive signed third-party webhook",
        description: "Requires X-Event-Id and X-Webhook-Signature. Signature is verified against the raw request body. Duplicate provider/event IDs are ignored. This endpoint does not use the JWT cookie.",
        parameters: [
          { name: "provider", in: "path", required: true, schema: { type: "string" } },
          { name: "X-Event-Id", in: "header", required: true, schema: { type: "string", maxLength: 200 } },
          { name: "X-Webhook-Signature", in: "header", required: true, schema: { type: "string" } }
        ],
        requestBody: {
          required: true,
          content: { "application/json": { schema: { type: "object" }, example: { event: "project.updated", id: "evt_123" } } }
        },
        responses: {
          "200": { description: "Event accepted or duplicate ignored." },
          "400": { description: "Invalid provider, event ID or payload." },
          "401": { description: "Invalid webhook signature." }
        }
      }
    },
    "/api/v1/jobs/dead-letter": {
      get: {
        tags: ["Jobs"],
        summary: "List dead-letter jobs (platform admin only)",
        security: [{ cookieAuth: [] }],
        responses: {
          "200": { description: "Dead-letter jobs." },
          "403": { $ref: "#/components/responses/Forbidden" }
        }
      }
    },
    "/api/v1/jobs/dead-letter/{id}/retry": {
      post: {
        tags: ["Jobs"],
        summary: "Retry dead-letter job (platform admin only)",
        security: [{ cookieAuth: [] }],
        parameters: [{
          name: "id", in: "path", required: true,
          schema: { type: "integer" }
        }],
        responses: {
          "200": { description: "Job queued for retry." },
          "404": { description: "Job not found." }
        }
      }
    }
  }
};
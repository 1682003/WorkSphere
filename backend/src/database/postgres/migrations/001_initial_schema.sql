CREATE TABLE users (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    email VARCHAR(254) NOT NULL,
    name VARCHAR(120) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX idx_users_email_unique
ON users (LOWER(email));


CREATE TABLE organizations (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    slug VARCHAR(100) NOT NULL UNIQUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


CREATE TABLE organization_memberships (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    organization_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    role VARCHAR(30) NOT NULL DEFAULT 'member',
    joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    FOREIGN KEY (organization_id)
        REFERENCES organizations(id) ON DELETE CASCADE,

    FOREIGN KEY (user_id)
        REFERENCES users(id) ON DELETE CASCADE,

    UNIQUE (organization_id, user_id),

    CHECK (role IN (
        'organization_owner',
        'project_manager',
        'member'
    ))
);

CREATE INDEX idx_memberships_user
ON organization_memberships(user_id);


CREATE TABLE projects (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    organization_id BIGINT NOT NULL,
    name VARCHAR(120) NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    status VARCHAR(20) NOT NULL DEFAULT 'active',
    created_by BIGINT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE (organization_id, id),

    FOREIGN KEY (organization_id)
        REFERENCES organizations(id) ON DELETE CASCADE,

    FOREIGN KEY (organization_id, created_by)
        REFERENCES organization_memberships(organization_id, user_id),

    CHECK (status IN ('active', 'completed', 'archived'))
);

CREATE INDEX idx_projects_organization
ON projects(organization_id);


CREATE TABLE tasks (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    organization_id BIGINT NOT NULL,
    project_id BIGINT NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    status VARCHAR(20) NOT NULL DEFAULT 'todo',
    priority VARCHAR(20) NOT NULL DEFAULT 'medium',
    assigned_to BIGINT,
    due_date DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE (organization_id, id),

    FOREIGN KEY (organization_id, project_id)
        REFERENCES projects(organization_id, id) ON DELETE CASCADE,

    FOREIGN KEY (organization_id, assigned_to)
        REFERENCES organization_memberships(organization_id, user_id),

    CHECK (status IN ('todo', 'in_progress', 'completed')),
    CHECK (priority IN ('low', 'medium', 'high'))
);

CREATE INDEX idx_tasks_project
ON tasks(organization_id, project_id);

CREATE INDEX idx_tasks_assignee
ON tasks(organization_id, assigned_to);

CREATE INDEX idx_tasks_status
ON tasks(organization_id, status);


CREATE TABLE comments (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    organization_id BIGINT NOT NULL,
    task_id BIGINT NOT NULL,
    author_id BIGINT NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    FOREIGN KEY (organization_id, task_id)
        REFERENCES tasks(organization_id, id) ON DELETE CASCADE,

    FOREIGN KEY (organization_id, author_id)
        REFERENCES organization_memberships(organization_id, user_id),

    CHECK (LENGTH(TRIM(content)) > 0)
);

CREATE INDEX idx_comments_task
ON comments(organization_id, task_id, created_at);


CREATE TABLE attachments (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    organization_id BIGINT NOT NULL,
    task_id BIGINT NOT NULL,
    uploaded_by BIGINT NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    storage_key VARCHAR(500) NOT NULL,
    mime_type VARCHAR(150) NOT NULL,
    file_size BIGINT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    FOREIGN KEY (organization_id, task_id)
        REFERENCES tasks(organization_id, id) ON DELETE CASCADE,

    FOREIGN KEY (organization_id, uploaded_by)
        REFERENCES organization_memberships(organization_id, user_id),

    UNIQUE (organization_id, storage_key),

    CHECK (file_size > 0)
);

CREATE INDEX idx_attachments_task
ON attachments(organization_id, task_id);


CREATE TABLE audit_events (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    organization_id BIGINT NOT NULL,
    actor_id BIGINT,
    event_key VARCHAR(150) NOT NULL,
    event_type VARCHAR(100) NOT NULL,
    entity_type VARCHAR(100) NOT NULL,
    entity_id BIGINT NOT NULL,
    metadata JSONB NOT NULL DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    FOREIGN KEY (organization_id)
        REFERENCES organizations(id) ON DELETE CASCADE,

    FOREIGN KEY (organization_id, actor_id)
        REFERENCES organization_memberships(organization_id, user_id),

    UNIQUE (organization_id, event_key)
);

CREATE INDEX idx_audit_organization_date
ON audit_events(organization_id, created_at DESC);

CREATE INDEX idx_audit_entity
ON audit_events(organization_id, entity_type, entity_id);
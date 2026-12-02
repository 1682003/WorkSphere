from datetime import date, datetime
from typing import Literal
from pydantic import BaseModel, ConfigDict, Field, model_validator


class TaskInput(BaseModel):
    model_config = ConfigDict(extra="forbid")
    id: int = Field(gt=0)
    project_id: int = Field(gt=0)
    title: str = Field(min_length=1, max_length=200)
    assignee: str | None = Field(default=None, max_length=254)
    status: Literal["todo", "in_progress", "completed"]
    priority: Literal["low", "medium", "high"]
    created_at: datetime
    completed_at: datetime | None = None
    due_date: date | None = None

    @model_validator(mode="after")
    def validate_dates(self):
        if self.completed_at and self.completed_at < self.created_at:
            raise ValueError("completed_at cannot be earlier than created_at")
        if self.status == "completed" and self.completed_at is None:
            raise ValueError("completed tasks require completed_at")
        if self.status != "completed" and self.completed_at is not None:
            raise ValueError("only completed tasks may have completed_at")
        return self


class ProjectInput(BaseModel):
    model_config = ConfigDict(extra="forbid")
    id: int = Field(gt=0)
    name: str = Field(min_length=1, max_length=120)
    status: Literal["active", "on_hold", "completed"]
    tasks: list[TaskInput] = Field(default_factory=list, max_length=20000)

    @model_validator(mode="after")
    def validate_project_tasks(self):
        if any(task.project_id != self.id for task in self.tasks):
            raise ValueError("every task project_id must match its containing project")
        task_ids = [task.id for task in self.tasks]
        if len(task_ids) != len(set(task_ids)):
            raise ValueError("task IDs must be unique within a project")
        return self


class AnalyticsRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    as_of: date
    projects: list[ProjectInput] = Field(min_length=1, max_length=500)

    @model_validator(mode="after")
    def validate_projects(self):
        ids = [project.id for project in self.projects]
        if len(ids) != len(set(ids)):
            raise ValueError("project IDs must be unique")
        return self


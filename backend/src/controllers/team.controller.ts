import { Request, Response, NextFunction } from "express";
import * as service from "../services/team.service.js";

export function create(req: Request, res: Response, next: NextFunction) {
  try {
    const result = service.createTeam(
      Number(req.params.organizationId),
      req.body.name,
      req.body.description,
      req.user!.email
    );

    res.status(201).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

export function list(req: Request, res: Response, next: NextFunction) {
  try {
    res.json({
      success: true,
      data: service.listTeams(Number(req.params.organizationId)),
    });
  } catch (error) {
    next(error);
  }
}

export function addMember(req: Request, res: Response, next: NextFunction) {
  try {
    const result = service.addTeamMember(
      Number(req.params.teamId),
      req.body.email.toLowerCase()
    );

    if (!result) {
      res.status(404).json({ success: false, message: "Team not found." });
      return;
    }

    res.status(201).json({ success: true, data: result });
  } catch (error) {
    if (error instanceof Error && error.message === "USER_NOT_ORGANIZATION_MEMBER") {
      res.status(400).json({
        success: false,
        message: "User must belong to the organization before joining a team.",
      });
      return;
    }
    next(error);
  }
}

export function members(req: Request, res: Response, next: NextFunction) {
  try {
    res.json({
      success: true,
      data: service.listTeamMembers(Number(req.params.teamId)),
    });
  } catch (error) {
    next(error);
  }
}

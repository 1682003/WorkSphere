import { Request, Response, NextFunction } from "express";
import * as service from "../services/organization.service.js";

export function create(req: Request, res: Response, next: NextFunction) {
  try {
    const organization = service.createOrganization(
      req.body.name,
      req.body.description,
      req.user!.email
    );

    res.status(201).json({ success: true, data: organization });
  } catch (error) {
    next(error);
  }
}

export function list(req: Request, res: Response, next: NextFunction) {
  try {
    res.json({
      success: true,
      data: service.getOrganizations(req.user!.email, req.user!.role),
    });
  } catch (error) {
    next(error);
  }
}

import { Request, Response, NextFunction } from "express";
import { isOrganizationMember } from "../repositories/organization.repository.js";

export function organizationAccess(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const organizationId = Number(req.params.organizationId);

  if (!Number.isSafeInteger(organizationId) || organizationId < 1) {
    res.status(400).json({
      success: false,
      message: "Invalid organization ID.",
    });
    return;
  }

  if (req.user?.role === "platform_admin") {
    next();
    return;
  }

  if (!req.user || !isOrganizationMember(organizationId, req.user.email)) {
    res.status(403).json({
      success: false,
      message: "Access denied to this organization.",
    });
    return;
  }

  next();
}

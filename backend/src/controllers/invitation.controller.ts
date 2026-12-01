import { Request, Response, NextFunction } from "express";
import * as service from "../services/invitation.service.js";

export function create(req: Request, res: Response, next: NextFunction) {
  try {
    const result = service.createInvitation(
      Number(req.params.organizationId),
      req.body.email,
      req.body.role,
      req.user!.email
    );

    res.status(201).json({
      success: true,
      data: result.invitation,
      invitationToken: result.invitationToken,
      note: "Demo token returned because email delivery is not configured.",
    });
  } catch (error) {
    next(error);
  }
}

export function list(req: Request, res: Response, next: NextFunction) {
  try {
    res.json({
      success: true,
      data: service.listInvitations(Number(req.params.organizationId)),
    });
  } catch (error) {
    next(error);
  }
}

export function accept(req: Request, res: Response) {
  try {
    const result = service.acceptInvitation(
      req.body.token,
      req.user!.email
    );

    res.json({ success: true, data: result });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";

    const status = message === "INVITATION_EMAIL_MISMATCH" ? 403 : 400;

    res.status(status).json({
      success: false,
      message: "Invitation could not be accepted.",
    });
  }
}

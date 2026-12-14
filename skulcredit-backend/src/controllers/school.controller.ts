import { Request, Response, NextFunction } from "express";
import schoolService from "../services/school.service";
import { successResponse } from "../utils/response";

class SchoolController {
  async getProfile(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const result = await schoolService.getProfile(req.user!.userId);
      successResponse(res, 200, "School profile fetched successfully", result);
    } catch (error) {
      next(error);
    }
  }

  async completeRegistration(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const result = await schoolService.completeRegistration(
        req.user!.userId,
        req.body,
      );
      successResponse(
        res,
        200,
        "Registration details submitted for review",
        result,
      );
    } catch (error) {
      next(error);
    }
  }

  async updateProfile(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const result = await schoolService.updateProfile(
        req.user!.userId,
        req.body,
      );
      successResponse(res, 200, "School profile updated successfully", result);
    } catch (error) {
      next(error);
    }
  }

  async updateBankDetails(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const result = await schoolService.updateBankDetails(
        req.user!.userId,
        req.body,
      );
      successResponse(res, 200, "Bank details updated successfully", result);
    } catch (error) {
      next(error);
    }
  }

  async getApplications(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const result = await schoolService.getApplications(
        req.user!.userId,
        req.query,
      );
      successResponse(res, 200, "Applications fetched successfully", result);
    } catch (error) {
      next(error);
    }
  }

  async getApplication(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const result = await schoolService.getApplication(
        req.user!.userId,
        String(req.params.id),
      );
      successResponse(res, 200, "Application fetched successfully", result);
    } catch (error) {
      next(error);
    }
  }

  async verifyEnrollment(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const result = await schoolService.verifyEnrollment(
        req.user!.userId,
        String(req.params.id),
        req.body,
      );
      const action = req.body.action === "confirm" ? "confirmed" : "rejected";
      successResponse(res, 200, `Enrollment ${action} successfully`, result);
    } catch (error) {
      next(error);
    }
  }

  async getDashboard(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const result = await schoolService.getDashboard(req.user!.userId);
      successResponse(
        res,
        200,
        "School dashboard fetched successfully",
        result,
      );
    } catch (error) {
      next(error);
    }
  }

  async validateDisbursementLink(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const id = String(req.params.id);
      const result = await schoolService.validateDisbursementLink(id);
      successResponse(res, 200, "Funding request link is valid", result);
    } catch (error) {
      next(error);
    }
  }

  async requestDisbursementOtp(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const id = String(req.params.id);
      const { email } = req.body as { email: string };
      const result = await schoolService.requestDisbursementOtp(id, email);
      successResponse(res, 200, "OTP sent to funding partner email", result);
    } catch (error) {
      next(error);
    }
  }

  async verifyDisbursementOtp(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const id = String(req.params.id);
      const { challengeToken, otp } = req.body as {
        challengeToken: string;
        otp: string;
      };
      const result = await schoolService.verifyDisbursementOtp(
        id,
        challengeToken,
        otp,
      );
      successResponse(res, 200, "OTP verified successfully", result);
    } catch (error) {
      next(error);
    }
  }

  async getDisbursementDetails(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const id = String(req.params.id);
      schoolService.assertDisbursementAccess(id, req.headers.authorization);
      const result = await schoolService.getDisbursementDetails(id);
      successResponse(
        res,
        200,
        "Disbursement details fetched successfully",
        result,
      );
    } catch (error) {
      next(error);
    }
  }

  async getStudents(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const result = await schoolService.getStudents(
        req.user!.userId,
        req.query as { page?: string; limit?: string; search?: string },
      );
      successResponse(res, 200, "Students fetched successfully", result);
    } catch (error) {
      next(error);
    }
  }

  async createStudent(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const result = await schoolService.createStudent(
        req.user!.userId,
        req.body,
      );
      successResponse(res, 201, "Student created successfully", result);
    } catch (error) {
      next(error);
    }
  }

  async updateStudent(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const result = await schoolService.updateStudent(
        req.user!.userId,
        String(req.params.id),
        req.body,
      );
      successResponse(res, 200, "Student updated successfully", result);
    } catch (error) {
      next(error);
    }
  }

  async getStudent(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const result = await schoolService.getStudent(
        req.user!.userId,
        String(req.params.id),
      );
      successResponse(res, 200, "Student fetched successfully", result);
    } catch (error) {
      next(error);
    }
  }

  async getDisbursements(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const result = await schoolService.getDisbursements(
        req.user!.userId,
        req.query as { page?: string; limit?: string; status?: string },
      );
      successResponse(res, 200, "Disbursements fetched successfully", result);
    } catch (error) {
      next(error);
    }
  }

  async disbursementCallback(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const id = String(req.params.id);
      const actor = schoolService.assertDisbursementAccess(
        id,
        req.headers.authorization,
      );
      const { action, note } = req.body as {
        action: "disbursed" | "rejected";
        note?: string;
      };
      const fullNote = actor.email
        ? `${note ? `${note} ` : ""}(Verified partner: ${actor.email})`
        : note;
      const result = await schoolService.disbursementCallback(
        id,
        action,
        fullNote,
      );
      successResponse(
        res,
        200,
        `Disbursement ${action === "disbursed" ? "confirmed" : "rejected"} successfully`,
        result,
      );
    } catch (error) {
      next(error);
    }
  }
}

export default new SchoolController();

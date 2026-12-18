import { Op, fn, col } from "sequelize";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import { SchoolRepository } from "../repositories";
import {
  Student,
  LoanApplication,
  ApplicationEvent,
  User,
  Parent,
  CatalogSchool,
  SchoolRequest,
  SchoolBankAccount,
  RepaymentSchedule,
  School,
  Disbursement,
  FundingPartner,
  FundingPartnerContact,
} from "../models/index";
import ApiError from "../utils/apiError";
import emailService from "../emails/email.service";
import { formatNaira } from "../utils/format";
import eventNotifier from "../notifications/event.notifier";
import { ParentRepository, UserRepository } from "../repositories";
import logger from "../config/logger";
import env from "../config/env";

interface GetApplicationsQuery {
  status?: string;
  page?: number | string;
  limit?: number | string;
}

interface GetStudentsQuery {
  page?: number | string;
  limit?: number | string;
  search?: string;
}

interface UpdateStudentData {
  firstName?: string;
  lastName?: string;
  studentId?: string;
  gradeLevel?: string;
  tuitionAmount?: number;
}

interface CreateStudentData {
  firstName: string;
  lastName: string;
  studentId?: string;
  gradeLevel: string;
  tuitionAmount: number;
  parentId: string;
}

interface GetDisbursementsQuery {
  page?: number | string;
  limit?: number | string;
  status?: string;
}

interface VerifyEnrollmentData {
  action: "confirm" | "reject";
  confirmedTuitionAmount?: number;
  note?: string;
}

class SchoolService {
  async getProfile(userId: string) {
    const school = await SchoolRepository.findOne(
      { userId },
      {
        include: [
          {
            model: User,
            as: "user",
            attributes: ["email", "phoneNumber", "isEmailVerified"],
          },
        ],
      },
    );
    if (!school) throw new ApiError(404, "School profile not found");

    const catalogSchool = await CatalogSchool.findOne({
      where: { name: school.schoolName },
      attributes: ["id"],
    });

    return {
      ...school.toJSON(),
      catalogSchoolId: catalogSchool?.id ?? null,
    };
  }

  async completeRegistration(userId: string, data: Record<string, unknown>) {
    const school = await SchoolRepository.findOne({ userId });
    if (!school) throw new ApiError(404, "School profile not found");
    if (school.status === "approved")
      throw new ApiError(400, "School is already approved");
    return school.update({ ...data, status: "under_review" });
  }

  async updateProfile(userId: string, data: Record<string, unknown>) {
    const school = await SchoolRepository.findOne({ userId });
    if (!school) throw new ApiError(404, "School profile not found");

    const allowed = [
      "contactPerson",
      "website",
      "population",
      "addressStreet",
      "addressCity",
      "addressState",
      "addressCountry",
      "logoUrl",
    ];

    const filtered = Object.fromEntries(
      Object.entries(data).filter(([k]) => allowed.includes(k)),
    );
    return school.update(filtered);
  }

  async updateBankDetails(
    userId: string,
    bankDetails: {
      bankName: string;
      accountName: string;
      accountNumber: string;
    },
  ) {
    const school = await SchoolRepository.findOne({ userId });
    if (!school) throw new ApiError(404, "School profile not found");
    return school.update({
      bankName: bankDetails.bankName,
      bankAccountName: bankDetails.accountName,
      bankAccountNumber: bankDetails.accountNumber,
    });
  }

  async getApplications(
    userId: string,
    { status, page = 1, limit = 20 }: GetApplicationsQuery = {},
  ) {
    const school = await SchoolRepository.findOne({ userId });
    if (!school) throw new ApiError(404, "School profile not found");

    const catalogSchool = await CatalogSchool.findOne({
      where: { name: school.schoolName },
      attributes: ["id"],
    });

    const whereConditions: import("sequelize").WhereOptions[] = [
      { schoolId: school.id },
    ];
    if (catalogSchool) {
      whereConditions.push({ catalogSchoolId: catalogSchool.id });
    }

    const where: Record<string, unknown> = { [Op.or]: whereConditions };
    if (status) where.status = status;

    const offset = (parseInt(String(page)) - 1) * parseInt(String(limit));
    const { count, rows } = await LoanApplication.findAndCountAll({
      where,
      include: [
        {
          model: Student,
          as: "student",
          attributes: [
            "id",
            "firstName",
            "lastName",
            "gradeLevel",
            "studentId",
          ],
          include: [
            {
              model: Parent,
              as: "parent",
              attributes: ["id", "firstName", "lastName"],
            },
          ],
        },
      ],
      order: [["createdAt", "DESC"]],
      limit: parseInt(String(limit)),
      offset,
    });

    return {
      applications: rows,
      pagination: {
        total: count,
        page: parseInt(String(page)),
        limit: parseInt(String(limit)),
        totalPages: Math.ceil(count / parseInt(String(limit))),
      },
    };
  }

  async getApplication(userId: string, applicationId: string) {
    const school = await SchoolRepository.findOne({ userId });
    if (!school) throw new ApiError(404, "School profile not found");

    const catalogSchool = await CatalogSchool.findOne({
      where: { name: school.schoolName },
      attributes: ["id"],
    });

    const application = await LoanApplication.findOne({
      where: {
        id: applicationId,
        [Op.or]: [
          { schoolId: school.id },
          ...(catalogSchool ? [{ catalogSchoolId: catalogSchool.id }] : []),
        ],
      },
      include: [
        {
          model: Student,
          as: "student",
          attributes: [
            "id",
            "firstName",
            "lastName",
            "gradeLevel",
            "studentId",
            "tuitionAmount",
          ],
          include: [
            {
              model: Parent,
              as: "parent",
              attributes: ["id", "firstName", "lastName"],
              include: [
                {
                  model: User,
                  as: "user",
                  attributes: ["email", "phoneNumber"],
                },
              ],
            },
          ],
        },
        {
          model: CatalogSchool,
          as: "catalogSchool",
          attributes: [
            "id",
            "name",
            "tier",
            "serviceChargeRate",
            "isRegistered",
          ],
        },
        {
          model: School,
          as: "school",
          attributes: [
            "id",
            "schoolName",
            "contactPerson",
            "addressStreet",
            "addressCity",
            "addressState",
            "bankName",
            "bankAccountName",
            "bankAccountNumber",
          ],
        },
        {
          model: ApplicationEvent,
          as: "events",
          order: [["createdAt", "ASC"]],
        },
      ],
    });

    if (!application) throw new ApiError(404, "Application not found");
    return application;
  }

  async verifyEnrollment(
    userId: string,
    applicationId: string,
    { action, confirmedTuitionAmount, note }: VerifyEnrollmentData,
  ) {
    const school = await SchoolRepository.findOne({ userId });
    if (!school) throw new ApiError(404, "School profile not found");

    const catalogSchool = await CatalogSchool.findOne({
      where: { name: school.schoolName },
      attributes: ["id"],
    });

    const application = await LoanApplication.findOne({
      where: {
        id: applicationId,
        [Op.or]: [
          { schoolId: school.id },
          ...(catalogSchool ? [{ catalogSchoolId: catalogSchool.id }] : []),
        ],
      },
    });
    if (!application) throw new ApiError(404, "Application not found");

    if (!["school_verification", "pending"].includes(application.status)) {
      throw new ApiError(
        400,
        `Application is in '${application.status}' status and is not awaiting school verification`,
      );
    }

    if (!application.schoolId && school.id) {
      await application.update({ schoolId: school.id });
    }

    if (action === "confirm") {
      await application.update({
        schoolVerificationStatus: "confirmed",
        schoolVerifiedAt: new Date(),
        schoolVerificationNote: note ?? null,
        ...(confirmedTuitionAmount && {
          amountRequested: confirmedTuitionAmount,
        }),
        status: "under_review",
      });
      await ApplicationEvent.create({
        loanApplicationId: application.id,
        actor: "school",
        actorId: school.id,
        status: "under_review",
        note: note ?? "Enrollment and fee amount confirmed by school",
      });
    } else {
      await application.update({
        schoolVerificationStatus: "rejected",
        schoolVerifiedAt: new Date(),
        schoolVerificationNote: note ?? null,
        status: "rejected",
        rejectionReason:
          note ?? "Enrollment could not be confirmed by the school",
      });
      await ApplicationEvent.create({
        loanApplicationId: application.id,
        actor: "school",
        actorId: school.id,
        status: "rejected",
        note: note ?? "Enrollment rejected by school",
      });

      eventNotifier.notifyApplicationRejected(application.parentId, application.id, note);

      this._sendParentRejectionEmail(
        application.id,
        note ?? "Enrollment could not be confirmed by the school",
      ).catch((err) =>
        logger.warn(
          `[school.service] Parent rejection email failed: ${(err as Error).message}`,
        ),
      );
    }

    return LoanApplication.findByPk(applicationId);
  }

  async getDashboard(userId: string) {
    const school = await SchoolRepository.findOne({ userId });
    if (!school) throw new ApiError(404, "School profile not found");

    const catalogSchool = await CatalogSchool.findOne({
      where: { name: school.schoolName },
      attributes: ["id"],
    });

    const schoolWhere = catalogSchool
      ? {
          [Op.or]: [
            { schoolId: school.id },
            { catalogSchoolId: catalogSchool.id },
          ],
        }
      : { schoolId: school.id };

    const [
      totalStudents,
      totalApplications,
      pendingVerification,
      recentApplications,
    ] = await Promise.all([
      Student.count({ where: { schoolId: school.id } }),
      LoanApplication.count({ where: schoolWhere }),
      LoanApplication.count({
        where: {
          ...schoolWhere,
          status: { [Op.in]: ["school_verification", "pending"] },
        },
      }),
      LoanApplication.findAll({
        where: schoolWhere,
        include: [
          {
            model: Student,
            as: "student",
            attributes: ["id", "firstName", "lastName", "gradeLevel"],
          },
        ],
        order: [["createdAt", "DESC"]],
        limit: 5,
      }),
    ]);

    return {
      profile: school,
      stats: { totalStudents, totalApplications, pendingVerification },
      recentApplications,
    };
  }

  async getStudents(
    userId: string,
    { page = 1, limit = 10, search }: GetStudentsQuery = {},
  ) {
    const school = await SchoolRepository.findOne({ userId });
    if (!school) throw new ApiError(404, "School profile not found");

    const catalogSchool = await CatalogSchool.findOne({
      where: { name: school.schoolName },
      attributes: ["id"],
    });

    if (!catalogSchool) {
      return {
        students: [],
        pagination: {
          total: 0,
          page: 1,
          limit: parseInt(String(limit)),
          totalPages: 0,
        },
      };
    }

    const where = search
      ? {
          schoolId: catalogSchool.id,
          [Op.or]: [
            { firstName: { [Op.iLike]: `%${search}%` } },
            { lastName: { [Op.iLike]: `%${search}%` } },
            { studentId: { [Op.iLike]: `%${search}%` } },
            { gradeLevel: { [Op.iLike]: `%${search}%` } },
          ],
        }
      : { schoolId: catalogSchool.id };

    const offset = (parseInt(String(page)) - 1) * parseInt(String(limit));
    const { count, rows } = await Student.findAndCountAll({
      where,
      include: [
        {
          model: Parent,
          as: "parent",
          attributes: ["id", "firstName", "lastName"],
          include: [
            {
              model: User,
              as: "user",
              attributes: ["email", "phoneNumber"],
            },
          ],
        },
      ],
      order: [["createdAt", "DESC"]],
      limit: parseInt(String(limit)),
      offset,
    });

    return {
      students: rows,
      pagination: {
        total: count,
        page: parseInt(String(page)),
        limit: parseInt(String(limit)),
        totalPages: Math.ceil(count / parseInt(String(limit))),
      },
    };
  }

  async getStudent(userId: string, studentId: string) {
    const school = await SchoolRepository.findOne({ userId });
    if (!school) throw new ApiError(404, "School profile not found");

    const catalogSchool = await CatalogSchool.findOne({
      where: { name: school.schoolName },
      attributes: ["id"],
    });

    const student = await Student.findOne({
      where: {
        id: studentId,
        ...(catalogSchool ? { schoolId: catalogSchool.id } : {}),
      },
      include: [
        {
          model: Parent,
          as: "parent",
          attributes: ["id", "firstName", "lastName"],
          include: [
            {
              model: User,
              as: "user",
              attributes: ["email", "phoneNumber"],
            },
          ],
        },
        {
          model: LoanApplication,
          as: "loanApplications",
          attributes: [
            "id",
            "referenceNumber",
            "status",
            "amountRequested",
            "amountApproved",
            "tenor",
            "createdAt",
          ],
          required: false,
          order: [["createdAt", "DESC"]],
        },
      ],
    });

    if (!student) throw new ApiError(404, "Student not found");
    return student;
  }

  async createStudent(userId: string, data: CreateStudentData) {
    const school = await SchoolRepository.findOne({ userId });
    if (!school) throw new ApiError(404, "School profile not found");

    const catalogSchool = await CatalogSchool.findOne({
      where: { name: school.schoolName },
      attributes: ["id"],
    });
    if (!catalogSchool)
      throw new ApiError(404, "School catalog entry not found");

    if (data.parentId) {
      const parent = await Parent.findByPk(data.parentId, {
        attributes: ["id"],
      });
      if (!parent) throw new ApiError(404, "Parent not found");
    }

    return Student.create({
      firstName: data.firstName,
      lastName: data.lastName,
      studentId: data.studentId ?? null,
      gradeLevel: data.gradeLevel,
      tuitionAmount: data.tuitionAmount,
      parentId: data.parentId ?? school.userId,
      schoolId: catalogSchool.id,
    });
  }

  async updateStudent(
    userId: string,
    studentId: string,
    data: UpdateStudentData,
  ) {
    const school = await SchoolRepository.findOne({ userId });
    if (!school) throw new ApiError(404, "School profile not found");

    const catalogSchool = await CatalogSchool.findOne({
      where: { name: school.schoolName },
      attributes: ["id"],
    });
    if (!catalogSchool)
      throw new ApiError(404, "School catalog entry not found");

    const student = await Student.findOne({
      where: { id: studentId, schoolId: catalogSchool.id },
    });
    if (!student) throw new ApiError(404, "Student not found");

    const allowed: (keyof UpdateStudentData)[] = [
      "firstName",
      "lastName",
      "studentId",
      "gradeLevel",
      "tuitionAmount",
    ];
    const filtered = Object.fromEntries(
      Object.entries(data).filter(([k]) =>
        allowed.includes(k as keyof UpdateStudentData),
      ),
    );
    return student.update(filtered);
  }

  async getDisbursements(
    userId: string,
    { page = 1, limit = 10, status }: GetDisbursementsQuery = {},
  ) {
    const school = await SchoolRepository.findOne({ userId });
    if (!school) throw new ApiError(404, "School profile not found");

    const where: Record<string, unknown> = { schoolId: school.id };
    if (status) where.status = status;

    const offset = (parseInt(String(page)) - 1) * parseInt(String(limit));
    const { count, rows } = await Disbursement.findAndCountAll({
      where,
      include: [
        {
          model: LoanApplication,
          as: "loanApplication",
          attributes: [
            "id",
            "referenceNumber",
            "amountRequested",
            "amountApproved",
            "status",
          ],
          include: [
            {
              model: Student,
              as: "student",
              attributes: [
                "id",
                "firstName",
                "lastName",
                "gradeLevel",
                "studentId",
              ],
            },
          ],
        },
      ],
      order: [["createdAt", "DESC"]],
      limit: parseInt(String(limit)),
      offset,
    });

    const [totalDisbursedResult, pendingAmountResult, lastSuccessful] =
      await Promise.all([
        Disbursement.findOne({
          where: { schoolId: school.id, status: "successful" },
          attributes: [[fn("SUM", col("amount")), "totalDisbursed"]],
          raw: true,
        }),
        Disbursement.findOne({
          where: {
            schoolId: school.id,
            status: { [Op.in]: ["pending", "processing"] },
          },
          attributes: [[fn("SUM", col("amount")), "pendingAmount"]],
          raw: true,
        }),
        Disbursement.findOne({
          where: { schoolId: school.id, status: "successful" },
          order: [["disbursed_at", "DESC"]],
          attributes: ["disbursedAt"],
        }),
      ]);

    return {
      disbursements: rows,
      summary: {
        totalDisbursed: Number(
          (totalDisbursedResult as unknown as { totalDisbursed?: string })
            ?.totalDisbursed ?? 0,
        ),
        pendingDisbursement: Number(
          (pendingAmountResult as unknown as { pendingAmount?: string })
            ?.pendingAmount ?? 0,
        ),
        lastPaymentDate: lastSuccessful?.disbursedAt ?? null,
      },
      pagination: {
        total: count,
        page: parseInt(String(page)),
        limit: parseInt(String(limit)),
        totalPages: Math.ceil(count / parseInt(String(limit))),
      },
    };
  }

  private _isValidUuid(id: string): boolean {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      id,
    );
  }

  async validateDisbursementLink(applicationId: string) {
    if (!this._isValidUuid(applicationId)) {
      throw new ApiError(404, "Funding request not found");
    }
    const application = await LoanApplication.findByPk(applicationId, {
      attributes: ["id"],
    });
    if (!application) throw new ApiError(404, "Funding request not found");
    return { valid: true };
  }

  private _signFpOtpHash(
    applicationId: string,
    email: string,
    otp: string,
    expiresAt: number,
  ): string {
    return crypto
      .createHmac("sha256", env.jwtSecret)
      .update(`${applicationId}:${email}:${otp}:${expiresAt}`)
      .digest("hex");
  }

  async requestDisbursementOtp(applicationId: string, rawEmail: string) {
    if (!this._isValidUuid(applicationId)) {
      throw new ApiError(404, "Funding request not found");
    }
    const normalizedEmail = rawEmail.trim().toLowerCase();
    if (!normalizedEmail) {
      throw new ApiError(400, "Funding partner email is required");
    }

    const application = await LoanApplication.findByPk(applicationId, {
      attributes: ["id"],
    });
    if (!application) throw new ApiError(404, "Funding request not found");

    let partnerName: string | null = null;
    const activePartners = await FundingPartner.findAll({
      where: { status: "active" },
      include: [
        {
          model: FundingPartnerContact,
          as: "contacts",
          where: { status: "active" },
          required: false,
        },
      ],
    });

    for (const p of activePartners) {
      if (p.email?.trim().toLowerCase() === normalizedEmail) {
        partnerName = p.name;
        break;
      }
      const contacts =
        (
          p as unknown as {
            contacts?: Array<{ email: string; fullName: string }>;
          }
        ).contacts ?? [];
      const matchedContact = contacts.find(
        (c) => c.email?.trim().toLowerCase() === normalizedEmail,
      );
      if (matchedContact) {
        partnerName = matchedContact.fullName || p.name;
        break;
      }
    }

    if (
      !partnerName &&
      env.fundingPartner.email &&
      env.fundingPartner.email.trim().toLowerCase() === normalizedEmail
    ) {
      partnerName = env.fundingPartner.name;
    }

    if (!partnerName) {
      throw new ApiError(
        403,
        "This email is not registered as an active funding partner.",
      );
    }

    const otp = String(crypto.randomInt(100000, 999999));
    const expiresAt = Date.now() + 15 * 60 * 1000;
    const otpHash = this._signFpOtpHash(
      applicationId,
      normalizedEmail,
      otp,
      expiresAt,
    );

    const challengeToken = jwt.sign(
      {
        purpose: "fp_otp_challenge",
        applicationId,
        email: normalizedEmail,
        partnerName,
        otpHash,
        expiresAt,
      },
      env.jwtSecret,
      { expiresIn: "15m" },
    );

    await emailService.sendOtp({ email: normalizedEmail, otp });

    return {
      challengeToken,
      email: normalizedEmail,
      expiresInMinutes: 15,
    };
  }

  async verifyDisbursementOtp(
    applicationId: string,
    challengeToken: string,
    otp: string,
  ) {
    if (!challengeToken || !otp?.trim()) {
      throw new ApiError(400, "Challenge token and OTP are required");
    }

    let decoded: {
      purpose?: string;
      applicationId?: string;
      email?: string;
      partnerName?: string;
      otpHash?: string;
      expiresAt?: number;
    };
    try {
      decoded = jwt.verify(challengeToken, env.jwtSecret) as typeof decoded;
    } catch {
      throw new ApiError(401, "OTP expired or invalid. Please request a new code.");
    }

    if (
      decoded.purpose !== "fp_otp_challenge" ||
      decoded.applicationId !== applicationId ||
      !decoded.email ||
      !decoded.otpHash ||
      !decoded.expiresAt
    ) {
      throw new ApiError(401, "Invalid OTP challenge.");
    }

    if (Date.now() > decoded.expiresAt) {
      throw new ApiError(401, "OTP has expired. Please request a new code.");
    }

    const expectedHash = this._signFpOtpHash(
      applicationId,
      decoded.email,
      otp.trim(),
      decoded.expiresAt,
    );
    const valid =
      expectedHash.length === decoded.otpHash.length &&
      crypto.timingSafeEqual(
        Buffer.from(expectedHash, "hex"),
        Buffer.from(decoded.otpHash, "hex"),
      );

    if (!valid) {
      throw new ApiError(401, "Incorrect OTP code. Please check and try again.");
    }

    const token = jwt.sign(
      {
        purpose: "fp_disbursement",
        applicationId,
        email: decoded.email,
        partnerName: decoded.partnerName ?? "Funding Partner",
      },
      env.jwtSecret,
      { expiresIn: "2h" },
    );

    return {
      token,
      email: decoded.email,
      partnerName: decoded.partnerName ?? "Funding Partner",
    };
  }

  assertDisbursementAccess(
    applicationId: string,
    authHeader?: string,
  ): { email?: string; partnerName?: string } {
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new ApiError(
        401,
        "OTP verification is required to access this disbursement request.",
      );
    }
    const token = authHeader.slice(7).trim();
    try {
      const decoded = jwt.verify(token, env.jwtSecret) as {
        purpose?: string;
        applicationId?: string;
        email?: string;
        partnerName?: string;
        roles?: string[];
      };
      if (
        decoded.purpose === "fp_disbursement" &&
        decoded.applicationId === applicationId
      ) {
        return { email: decoded.email, partnerName: decoded.partnerName };
      }
      if (
        Array.isArray(decoded.roles) &&
        decoded.roles.some((r) =>
          ["ADMIN", "SUPER_ADMIN", "ACCOUNTANT"].includes(r),
        )
      ) {
        return { email: decoded.email, partnerName: "Admin" };
      }
    } catch {
      // fall through to 401
    }
    throw new ApiError(
      401,
      "Your disbursement session has expired. Please verify OTP again.",
    );
  }

  async getDisbursementDetails(applicationId: string) {
    const application = await LoanApplication.findByPk(applicationId, {
      include: [
        {
          model: Student,
          as: "student",
          attributes: [
            "id",
            "firstName",
            "lastName",
            "studentId",
            "gradeLevel",
          ],
          include: [
            {
              model: Parent,
              as: "parent",
              attributes: ["id", "firstName", "lastName"],
            },
          ],
        },
        {
          model: CatalogSchool,
          as: "catalogSchool",
          attributes: ["id", "name", "tier", "serviceChargeRate"],
          include: [
            {
              model: SchoolBankAccount,
              as: "bankAccounts",
              attributes: [
                "id",
                "bankName",
                "accountNumber",
                "accountName",
                "isPrimary",
                "isVerified",
              ],
            },
          ],
        },
        {
          model: School,
          as: "school",
          attributes: [
            "bankName",
            "bankAccountName",
            "bankAccountNumber",
            "addressCity",
            "addressState",
          ],
        },
        {
          model: RepaymentSchedule,
          as: "schedule",
          attributes: [
            "installmentNumber",
            "dueDate",
            "totalAmount",
            "outstandingBalance",
            "status",
          ],
          order: [["installment_number", "ASC"]],
        },
      ],
    });

    if (!application) throw new ApiError(404, "Funding request not found");

    const parentProfile = await ParentRepository.findOne({
      id: application.parentId,
    });

    return {
      ...application.toJSON(),
      parent: parentProfile
        ? {
            firstName: parentProfile.firstName,
            lastName: parentProfile.lastName,
          }
        : undefined,
    };
  }

  async disbursementCallback(
    applicationId: string,
    action: "disbursed" | "rejected",
    note?: string,
  ) {
    const application = await LoanApplication.findByPk(applicationId, {
      include: [
        { model: Student, as: "student" },
        { model: CatalogSchool, as: "catalogSchool" },
      ],
    });
    if (!application) throw new ApiError(404, "Application not found");

    const frontendUrl =
      process.env.FRONTEND_URL ??
      (process.env.NODE_ENV === "production" || process.env.VERCEL
        ? "https://getskulcreditng.com"
        : "http://localhost:3000");

    const studentObj = (
      application as unknown as {
        student?: { firstName?: string; lastName?: string };
      }
    ).student;
    const catalogSchoolObj = (
      application as unknown as { catalogSchool?: { name?: string } }
    ).catalogSchool;
    const studentName =
      `${studentObj?.firstName ?? ""} ${studentObj?.lastName ?? ""}`.trim() ||
      "Student";
    const schoolName = catalogSchoolObj?.name ?? "School";
    const amountFmt = formatNaira(
      application.amountApproved ?? application.amountRequested,
    );
    const emailTasks: Promise<unknown>[] = [];

    if (action === "disbursed") {
      await application.update({
        status: "disbursed",
        disbursementStatus: "successful",
      });
      await Disbursement.update(
        { status: "successful", disbursedAt: new Date() },
        { where: { loanApplicationId: application.id } },
      );
      await ApplicationEvent.create({
        loanApplicationId: application.id,
        actor: "system",
        actorId: null,
        status: "disbursed",
        note: note ?? "Funds disbursed to school by funding partner",
      });
      eventNotifier.notifyDisbursementCompleted(
        application.parentId,
        application.id,
        Number(application.amountRequested),
      );

      const parentUser = await this._getParentUser(application.parentId);
      if (parentUser?.email) {
        const parentRecord = await ParentRepository.findOne({
          id: application.parentId,
        });
        emailTasks.push(
          emailService
            .sendDisbursementConfirmed({
              email: parentUser.email,
              parentName: parentRecord?.firstName ?? "",
              amount: amountFmt,
              referenceNumber: application.referenceNumber ?? "",
              repaymentLink: `${frontendUrl}/parent/repayment`,
            })
            .catch((err: Error) =>
              logger.error(
                `[school.service] sendDisbursementConfirmed failed: ${err.message}`,
              ),
            ),
        );
      }
    } else {
      await application.update({
        status: "rejected",
        disbursementStatus: "failed",
        rejectionReason: note ?? "Disbursement rejected by funding partner",
      });
      await Disbursement.update(
        {
          status: "failed",
          failureReason: note ?? "Disbursement rejected by funding partner",
        },
        { where: { loanApplicationId: application.id } },
      );
      await ApplicationEvent.create({
        loanApplicationId: application.id,
        actor: "system",
        actorId: null,
        status: "rejected",
        note:
          note ??
          "Disbursement rejected by funding partner — funds not transferred",
      });
      eventNotifier.notifyDisbursementFailed(
        application.parentId,
        application.id,
      );

      const parentUserForRejection = await this._getParentUser(
        application.parentId,
      );
      if (parentUserForRejection?.email) {
        const parentRecordForRejection = await ParentRepository.findOne({
          id: application.parentId,
        });
        emailTasks.push(
          emailService
            .sendDisbursementFailed({
              email: parentUserForRejection.email,
              parentName: parentRecordForRejection?.firstName ?? "",
              referenceNumber: application.referenceNumber ?? "",
              reason: note ?? undefined,
              applicationsLink: `${frontendUrl}/parent/applications`,
            })
            .catch((err: Error) =>
              logger.error(
                `[school.service] sendDisbursementFailed failed: ${err.message}`,
              ),
            ),
        );
      }
    }

    // Notify active Admins and registered School (if any) via email
    try {
      const admins = await User.findAll({
        where: { role: "admin", isActive: true },
        attributes: ["email"],
      });
      for (const admin of admins) {
        if (!admin.email) continue;
        emailTasks.push(
          emailService
            .sendDisbursementStatusAlert({
              email: admin.email,
              recipientLabel: "Admin",
              status: action,
              referenceNumber: application.referenceNumber ?? application.id,
              studentName,
              schoolName,
              amount: amountFmt,
              note,
              portalUrl: `${frontendUrl}/admin/applications/${application.id}`,
            })
            .catch((err: Error) =>
              logger.error(
                `[school.service] Admin disbursement alert failed (${admin.email}): ${err.message}`,
              ),
            ),
        );
      }

      if (application.schoolId) {
        const partnerSchool = await School.findByPk(application.schoolId, {
          attributes: ["userId", "schoolName"],
        });
        if (partnerSchool?.userId) {
          const schoolUser = await User.findByPk(partnerSchool.userId, {
            attributes: ["email"],
          });
          if (schoolUser?.email) {
            emailTasks.push(
              emailService
                .sendDisbursementStatusAlert({
                  email: schoolUser.email,
                  recipientLabel: partnerSchool.schoolName || schoolName,
                  status: action,
                  referenceNumber:
                    application.referenceNumber ?? application.id,
                  studentName,
                  schoolName,
                  amount: amountFmt,
                  note,
                  portalUrl: `${frontendUrl}/school/disbursements`,
                })
                .catch((err: Error) =>
                  logger.error(
                    `[school.service] School disbursement alert failed (${schoolUser.email}): ${err.message}`,
                  ),
                ),
            );
          }
        }
      }
    } catch (err) {
      logger.warn(
        `[school.service] Admin/school disbursement lookup failed: ${(err as Error).message}`,
      );
    }

    await Promise.allSettled(emailTasks);

    return LoanApplication.findByPk(applicationId);
  }

  private async _sendParentRejectionEmail(
    applicationId: string,
    reason: string,
  ): Promise<void> {
    const application = await LoanApplication.findByPk(applicationId, {
      include: [
        { model: Student, as: "student" },
        { model: CatalogSchool, as: "catalogSchool" },
      ],
    });
    if (!application) return;

    const parentUser = await this._getParentUser(application.parentId);
    if (!parentUser?.email) return;

    const parent = await ParentRepository.findOne({ id: application.parentId });
    if (!parent) return;

    const frontendUrl = process.env.FRONTEND_URL ?? env.frontendUrl;
    const student = (
      application as unknown as {
        student?: { firstName?: string; lastName?: string };
      }
    ).student;
    const catalogSchool = (
      application as unknown as { catalogSchool?: { name?: string } }
    ).catalogSchool;

    await emailService.sendApplicationRejected({
      email:            parentUser.email,
      parentName:       parent.firstName,
      studentName:      `${student?.firstName ?? ""} ${student?.lastName ?? ""}`.trim(),
      schoolName:       catalogSchool?.name ?? "your school",
      referenceNumber:  application.referenceNumber ?? "",
      reason,
      applicationsLink: `${frontendUrl}/parent/applications`,
    });
  }

  private async _sendParentServiceChargeEmail(
    applicationId: string,
  ): Promise<void> {
    const application = await LoanApplication.findByPk(applicationId, {
      include: [
        { model: Student, as: "student" },
        { model: CatalogSchool, as: "catalogSchool" },
      ],
    });
    if (!application) return;

    const parentUser = await this._getParentUser(application.parentId);
    if (!parentUser?.email) return;

    const parent = await ParentRepository.findOne({ id: application.parentId });
    if (!parent) return;

    const frontendUrl =
      process.env.FRONTEND_URL ??
      (process.env.NODE_ENV === "production" || process.env.VERCEL
        ? "https://getskulcreditng.com"
        : "http://localhost:3000");
    const serviceChargeLink = `${frontendUrl}/parent/service-charge?applicationId=${application.id}`;
    const serviceCharge = application.serviceChargeAmount
      ? formatNaira(application.serviceChargeAmount)
      : "N/A";
    const tuitionFmt = formatNaira(application.amountRequested);
    const student = (
      application as unknown as {
        student?: { firstName?: string; lastName?: string };
      }
    ).student;
    const catalogSchool = (
      application as unknown as { catalogSchool?: { name?: string } }
    ).catalogSchool;

    await emailService.sendServiceCharge({
      email:             parentUser.email,
      parentName:        parent.firstName,
      studentName:       `${student?.firstName ?? ""} ${student?.lastName ?? ""}`.trim(),
      schoolName:        catalogSchool?.name ?? "your school",
      referenceNumber:   application.referenceNumber ?? "",
      tuitionAmount:     tuitionFmt,
      serviceCharge,
      serviceChargeLink,
    });

    logger.info(
      `[school.service] Service charge email sent to parent ${parentUser.email} for application ${applicationId}`,
    );
  }

  private async _getParentUser(parentId: string) {
    const parent = await ParentRepository.findOne({ id: parentId });
    if (!parent) return null;
    return UserRepository.findById(parent.userId);
  }
}

export default new SchoolService();

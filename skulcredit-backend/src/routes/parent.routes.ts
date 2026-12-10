import { Router } from "express";
import parentController from "../controllers/parent.controller";
import validate from "../middlewares/validate.middleware";
import { protect } from "../middlewares/auth.middleware";
import { authorize } from "../middlewares/rbac.middleware";
import upload, { uploadPhoto } from "../middlewares/upload.middleware";
import uploadController from "../controllers/upload.controller";
import {
  completeProfileSchema,
  verifyKycSchema,
  verifyNinSchema,
  initBvnConsentSchema,
  completeBvnConsentSchema,
  addStudentSchema,
  updateStudentSchema,
  changePasswordSchema,
  schoolRequestSchema,
  submitApplicationSchema,
  submitWizardApplicationJsonSchema,
} from "../validators/parent.validator";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Parent
 *   description: "Parent profile, students, applications, schools (role: parent)"
 */

/**
 * @swagger
 * /parents/schools:
 *   get:
 *     summary: Browse approved partner schools
 *     tags: [Parent]
 *     security: []
 *     parameters:
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *       - in: query
 *         name: city
 *         schema: { type: string }
 *       - in: query
 *         name: state
 *         schema: { type: string }
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 20 }
 *     responses:
 *       200:
 *         description: Paginated list of partner schools
 */
router.get(
  "/schools",
  parentController.getSchoolDirectory.bind(parentController),
);

router.use(protect, authorize("parent"));

router.get("/profile", parentController.getProfile.bind(parentController));

// Current active school term — used by the dashboard modal and wizard
router.get(
  "/current-term",
  parentController.getCurrentTerm.bind(parentController),
);
// All academic sessions with nested terms — used by wizard session/term picker
router.get("/sessions", parentController.getSessions.bind(parentController));
router.put(
  "/profile",
  validate(completeProfileSchema),
  parentController.completeProfile.bind(parentController),
);
router.put(
  "/profile/photo",
  parentController.updateProfilePhoto.bind(parentController),
);
router.delete(
  "/profile/photo",
  parentController.deleteProfilePhoto.bind(parentController),
);
router.post(
  "/profile/avatar",
  uploadPhoto("parent").single("avatar"),
  uploadController.uploadDocument.bind(uploadController),
);
router.put(
  "/change-password",
  validate(changePasswordSchema),
  parentController.changePassword.bind(parentController),
);
router.post(
  "/kyc",
  validate(verifyKycSchema),
  parentController.verifyKYC.bind(parentController),
);
router.post(
  "/verify-nin",
  // Active identity method — NIN verification (replaces BVN consent flow)
  validate(verifyNinSchema),
  parentController.verifyNin.bind(parentController),
);

// BVN two-stage consent flow — commented out, replaced by NIN verification above.
// To re-enable: uncomment the two routes below and update the frontend wizard.
// router.post(
//   "/bvn-consent/init",
//   validate(initBvnConsentSchema),
//   parentController.initBvnConsent.bind(parentController),
// );
// router.put(
//   "/bvn-consent/complete",
//   validate(completeBvnConsentSchema),
//   parentController.completeBvnConsent.bind(parentController),
// );

router.get("/students", parentController.getStudents.bind(parentController));
router.post(
  "/students",
  validate(addStudentSchema),
  parentController.addStudent.bind(parentController),
);
router.get("/students/:id", parentController.getStudent.bind(parentController));
router.put(
  "/students/:id",
  validate(updateStudentSchema),
  parentController.updateStudent.bind(parentController),
);
router.delete(
  "/students/:id",
  parentController.deleteStudent.bind(parentController),
);

router.get(
  "/applications",
  parentController.getApplications.bind(parentController),
);
router.get(
  "/applications/:id",
  parentController.getApplication.bind(parentController),
);

/**
 * @swagger
 * /parents/applications/{id}/confirm-service-charge:
 *   post:
 *     summary: Mark service charge as paid for an application
 *     description: >
 *       Called after successful Paystack verification. Marks serviceFeePaid=true
 *       on the application so the parent can proceed to Setup Repayment Plan.
 *     tags: [Parent]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               paystackReference:
 *                 type: string
 *     responses:
 *       200:
 *         description: Service charge confirmed
 */
router.post(
  "/applications/:id/confirm-service-charge",
  parentController.confirmServiceCharge.bind(parentController),
);

/**
 * @swagger
 * /parents/applications/{id}/setup-repayment:
 *   post:
 *     summary: Confirm repayment plan and trigger funding partner handoff
 *     description: >
 *       Called after the parent pays the service charge. Generates the repayment
 *       schedule, marks the application as approved, and sends the funding request
 *       email to the configured funding partner.
 *     tags: [Parent]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               repaymentStartDate:
 *                 type: string
 *                 format: date
 *                 description: Optional ISO date for first installment (defaults to 1st of next month)
 *     responses:
 *       200:
 *         description: Repayment schedule created, funding partner notified
 *       400:
 *         description: Service charge not yet paid, or invalid application state
 *       409:
 *         description: Repayment schedule already exists
 */
router.post(
  "/applications/:id/setup-repayment",
  parentController.setupRepayment.bind(parentController),
);

router.get(
  "/applications/:id/mandate-preview",
  parentController.getMandatePreview.bind(parentController),
);

router.get(
  "/applications/:id/schedule",
  parentController.getRepaymentSchedule.bind(parentController),
);

router.post(
  "/applications/:id/pay-installment",
  parentController.payInstallment.bind(parentController),
);

router.get(
  "/school-requests",
  parentController.getSchoolRequests.bind(parentController),
);
router.post(
  "/school-requests",
  validate(schoolRequestSchema),
  parentController.requestSchool.bind(parentController),
);

router.get("/dashboard", parentController.getDashboard.bind(parentController));
router.get(
  "/payment-accounts",
  parentController.getPaymentAccounts.bind(parentController),
);

/**
 * @swagger
 * /parents/submit-application:
 *   post:
 *     summary: Submit full wizard application (profile + KYC + school + students)
 *     tags: [Parent]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [dob, addressStreet, addressCity, addressState, addressLga,
 *                        relationship, employerType, yearsInRole, monthlyIncome,
 *                        schoolId, institutionType, gradeLevel, repaymentPlan,
 *                        academicSession, tuitionAmount, tenor, students,
 *                        termsConfirmed, photo, kycDocs]
 *             properties:
 *               photo:
 *                 type: string
 *                 format: binary
 *               kycDocs:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *               docTypes:
 *                 type: string
 *                 description: JSON array of document type labels e.g. '["Bank Statement","Employment Letter"]'
 *               students:
 *                 type: string
 *                 description: JSON array of student objects
 *     responses:
 *       201:
 *         description: Application submitted successfully
 */
router.post(
  "/submit-application",
  upload.fields([
    { name: "photo", maxCount: 1 },
    { name: "kycDocs", maxCount: 10 },
  ]),
  validate(submitApplicationSchema),
  parentController.submitApplication.bind(parentController),
);

/**
 * @swagger
 * /parents/apply:
 *   post:
 *     summary: Submit new tuition application (JSON, KYC already complete)
 *     description: >
 *       Used by the 5-step StudentDetailsPage wizard.  The parent must already
 *       have completed KYC via the eligibility wizard.  Loan is booked with
 *       Lendsqr asynchronously via RabbitMQ.
 *     tags: [Parent]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [childId, schoolId, institutionTypeId, institutionTypeName,
 *                        gradeLevel, tuitionAmount, repaymentPlanId, tenor]
 *             properties:
 *               childId:
 *                 type: string
 *                 format: uuid
 *               schoolId:
 *                 type: string
 *                 format: uuid
 *               institutionTypeId:
 *                 type: string
 *                 format: uuid
 *               institutionTypeName:
 *                 type: string
 *               gradeLevel:
 *                 type: string
 *               tuitionAmount:
 *                 type: number
 *               repaymentPlanId:
 *                 type: string
 *                 enum: [full, 3month, 6month]
 *               tenor:
 *                 type: integer
 *               academicSession:
 *                 type: string
 *               term:
 *                 type: string
 *     responses:
 *       201:
 *         description: Application created and loan booking queued
 */
router.post(
  "/apply",
  validate(submitWizardApplicationJsonSchema),
  parentController.submitWizardApplicationJson.bind(parentController),
);

/**
 * @swagger
 * /parents/score-check:
 *   post:
 *     summary: Check loan score / karma before KYC (step 2 of eligibility wizard)
 *     tags: [Parent]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [bvn]
 *             properties:
 *               bvn:
 *                 type: string
 *                 example: "22222222222"
 *               requestedAmount:
 *                 type: number
 *                 default: 100
 *               location:
 *                 type: string
 *                 default: "Lagos"
 *     responses:
 *       200:
 *         description: Score check result
 */
router.post(
  "/score-check",
  parentController.checkLoanScore.bind(parentController),
);

router.get(
  "/eligibility-status",
  parentController.getEligibilityStatus.bind(parentController),
);

router.get(
  "/eligibility-profile",
  parentController.getEligibilityProfile.bind(parentController),
);

router.patch(
  "/eligibility-profile",
  parentController.updateEligibilityProfile.bind(parentController),
);

export default router;

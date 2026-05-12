import express from "express";
import { protect } from "../../middlewares/protectedRoute.middleware.js";

import {
  sendMessageController,
  getMessagesController,
  markMessagesReadController,
  sendDepartmentAnnouncementController,
  sendGlobalWaitingPatientsMessageController,
  sendGlobalActiveDoctorsMessageController,
  sendMessageToAdminController,
  replyToThreadController,
  getAdminThreadsController,
  getThreadMessagesController,
  getUserThreadMessagesController,
  getUserThreadsController,
  closeTicketController,
  previewRecipientsController,
} from "../../controllers/message/message.controller.js";

const router = express.Router();

/* ============================
   ADMIN → SEND DIRECT MESSAGE
============================ */
router.post(
  "/send",
  ...protect("ADMIN"),
  sendMessageController
);

/* ======================================
   ADMIN → DEPARTMENT ANNOUNCEMENT
====================================== */
router.post(
  "/department-announcement",
  ...protect("ADMIN"),
  sendDepartmentAnnouncementController
);

/* ==========================================
   ADMIN → GLOBAL WAITING PATIENTS ANNOUNCEMENT
========================================== */
router.post(
  "/global/waiting-patients",
  ...protect("ADMIN"),
  sendGlobalWaitingPatientsMessageController
);

/* ==========================================
   ADMIN → GLOBAL ACTIVE DOCTORS ANNOUNCEMENT
========================================== */
router.post(
  "/global/active-doctors",
  ...protect("ADMIN"),
  sendGlobalActiveDoctorsMessageController
);

/* ==========================================
   PATIENT, DOCTOR → SEND MESSAGE TO ADMIN
========================================== */
router.post(
  "/to-admin",
  ...protect("DOCTOR", "PATIENT"),
  sendMessageToAdminController
);

/* ============================
   USER (PATIENT / DOCTOR)
============================ */
router.get(
  "/my/threads",
  ...protect("PATIENT", "DOCTOR"),
  getUserThreadsController
);

router.get(
  "/my/thread/:threadId",
  ...protect("PATIENT", "DOCTOR"),
  getUserThreadMessagesController
);

router.post(
  "/tickets/:threadId/close",
  ...protect("ADMIN"),
  closeTicketController
);

router.post(
  "/reply",
  ...protect("ADMIN", "PATIENT", "DOCTOR"),
  replyToThreadController
);

router.get(
  "/admin/threads",
  ...protect("ADMIN"),
  getAdminThreadsController
);

router.get(
  "/thread/:threadId",
  ...protect("ADMIN"),
  getThreadMessagesController
);

/* ============================
   ADMIN → PREVIEW RECIPIENTS
============================ */
router.get(
  "/preview",
  ...protect("ADMIN"),
  previewRecipientsController
);

/* ============================
   USER → FETCH MESSAGE HISTORY
============================ */
router.get(
  "/",
  ...protect("ADMIN", "DOCTOR", "PATIENT"),
  getMessagesController
);

/* ============================
   USER → MARK AS READ
============================ */
router.post(
  "/read",
  ...protect("ADMIN", "DOCTOR", "PATIENT"),
  markMessagesReadController
);

export default router;
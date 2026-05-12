import express from "express";
import { savePushSubscription } from "../../controllers/notification/pushSubscription.controller.js";
import { sendPushNotification } from "../../controllers/notification/pushNotification.controller.js";
import { protect } from "../../middlewares/protectedRoute.middleware.js";

const router = express.Router();

router.post("/save-subscription", ...protect("PATIENT","DOCTOR","ADMIN"),savePushSubscription);
router.post("/send-notification", ...protect("PATIENT","DOCTOR","ADMIN"),sendPushNotification);


export default router;
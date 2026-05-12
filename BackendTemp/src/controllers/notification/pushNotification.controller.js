import PushSubscription from "../../models/pushSubscription.model.js";
import webpush from "../../utils/webPush.js";

export const sendPushNotification = async (req, res) => {
  try {
    const { userId, title, body } = req.body;

    if (!userId || !title || !body) {
      return res.status(400).json({
        success: false,
        message: "userId, title, and body are required",
      });
    }

    const savedSubscription = await PushSubscription.findOne({ userId });

    if (!savedSubscription) {
      return res.status(404).json({
        success: false,
        message: "Push subscription not found",
      });
    }

    const payload = JSON.stringify({
      title,
      body,
    });

    await webpush.sendNotification(
      savedSubscription.subscription,
      payload
    );

    return res.status(200).json({
      success: true,
      message: "Push notification sent successfully",
    });
  } catch (error) {
    console.error("Push Notification Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to send push notification",
    });
  }
};

export const triggerPushNotification = async ({
  userId,
  title,
  body,
  url = "/",
}) => {
  try {
    if (!userId || !title || !body) {
      throw new Error("userId, title, and body are required");
    }

    const savedSubscription =
      await PushSubscription.findOne({ userId });

    if (!savedSubscription) {
      return {
        success: false,
        message: "Push subscription not found",
      };
    }

    const payload = JSON.stringify({
      title,
      body,
      url,
    });

    await webpush.sendNotification(
      savedSubscription.subscription,
      payload
    );

    return {
      success: true,
      message: "Push notification sent successfully",
    };
  } catch (error) {
    console.error("Push Notification Error:", error);

    //  cleanup logic
    if (error.statusCode === 404 || error.statusCode === 410) {
      await PushSubscription.deleteOne({ userId });

      console.log(
        "Invalid push subscription removed from DB"
      );

      return {
        success: false,
        message: "Subscription expired and removed",
      };
    }

    return {
      success: false,
      message: "Failed to send push notification",
      error: error.message,
    };
  }
};
import PushSubscription from "../../models/pushSubscription.model.js";

export const savePushSubscription = async (req, res) => {
  try {
    const { userId, subscription } = req.body;

    if (!userId || !subscription) {
      return res.status(400).json({
        success: false,
        message: "userId and subscription are required",
      });
    }

    const existingSubscription = await PushSubscription.findOne({
      "subscription.endpoint": subscription.endpoint,
    });

    if (existingSubscription) {
      return res.status(200).json({
        success: true,
        message: "Subscription already exists",
      });
    }

    await PushSubscription.create({
      userId,
      subscription,
    });

    return res.status(201).json({
      success: true,
      message: "Push subscription saved successfully",
    });
  } catch (error) {
    console.error("Save Push Subscription Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
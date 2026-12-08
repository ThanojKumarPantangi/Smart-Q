import crypto from "crypto";
import bcrypt from "bcrypt";
import LoginVerification from "../../models/auth/LoginVerification.model.js";;
import User from "../../models/user/user.model.js";
import Device from "../../models/auth/device.model.js";
import UserSecurity from "../../models/auth/userSecurity.model.js";
import { createSession } from "../../services/auth/session.service.js";
import { issueTokens } from "../../services/auth/token.service.js";
import { sendEmail } from "../../utils/sendEmail.js";
import { getDeviceDetails  } from "../../utils/getDeviceDetails.util.js";
import { loginVerificationTemplate } from "../../emailTemplates/loginVerificationTemplate.js";
import { updateDeviceRecord } from "../../services/auth/deviceSecurity.service.js";
import { setDeviceCookies } from "../../utils/setDeviceCookies.util.js";
import { getCookieOptions } from "../../utils/cookie.util.js";

const clearLoginVerificationCookies = (res) => {
  res.clearCookie("loginVerificationToken");
  res.clearCookie("loginVerificationUid");
};

export const createLoginVerification = async ({
  user,
  location,
  cleanIp,
  userAgent,
  deviceId,
  deviceSecret,
  riskScore,
}) => {
  try {
    await LoginVerification.deleteMany({
      user: user._id,
      status: "PENDING",
    });

    const rawToken = crypto.randomBytes(32).toString("hex");

    const tokenHash = crypto
      .createHash("sha256")
      .update(rawToken)
      .digest("hex");

    const expiresAt = new Date(
      Date.now() + 15 * 60 * 1000
    );

    await LoginVerification.create({
      user: user._id,
      tokenHash,
      expiresAt,
      deviceId,
      deviceSecret,
      riskScore,
      location:location|| null,
      ipAddress: cleanIp,
      userAgent,
    });

    const verifyUrl =
      `${process.env.FRONTEND_URL}/verify-login?token=${rawToken}&uid=${user._id}`;

    const html = await loginVerificationTemplate({
      name: user?.name,
      verifyUrl,
      device: getDeviceDetails(userAgent)?.fullName,
      location:
        location?.city ||
        location?.country ||
        "Unknown location",
      logoUrl:
        "https://res.cloudinary.com/degc1ivlq/image/upload/v1778413633/SmartQ-512_twh0uk.png",
    });

    await sendEmail({
      to: user?.email,
      subject: "Login Verification Required",
      html,
    });

    return {
      success: true,
      message: "Verification email sent",
      rawToken,
      uid: user._id,
    };
  } catch (error) {
    console.error("Create Login Verification Error:", error);

    return {
      success: false,
      message: "Failed to send verification email",
    };
  }
};

export const resendLoginVerification = async (req, res) => {
  try {
    const { loginVerificationToken,loginVerificationUid } = req.cookies;

    if ( !loginVerificationToken || !loginVerificationUid ) {
      return res.status(400).json({
        success: false,
        message:
          "Verification session expired. Please login again.",
      });
    }

    const user = await User.findById(loginVerificationUid);

    if (!user) {
      clearLoginVerificationCookies(res);

      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Find existing pending verification
    const verification =
      await LoginVerification.findOne({
        user: user._id,
        status: "PENDING",
      });

    if (!verification) {
      clearLoginVerificationCookies(res);

      return res.status(404).json({
        success: false,
        message:
          "Verification request not found. Please login again.",
      });
    }

    // Generate fresh token
    const rawToken = crypto
      .randomBytes(32)
      .toString("hex");

    const tokenHash = crypto
      .createHash("sha256")
      .update(rawToken)
      .digest("hex");

    // Refresh expiry (15 mins)
    const expiresAt = new Date(
      Date.now() + 15 * 60 * 1000
    );

    // Update same verification record
    verification.tokenHash = tokenHash;
    verification.expiresAt = expiresAt;
    verification.status = "PENDING";

    await verification.save();

    const verifyUrl =
      `${process.env.FRONTEND_URL}/verify-login?token=${rawToken}&uid=${user._id}`;

    const html = await loginVerificationTemplate({
      name: user?.name,
      verifyUrl,
      device: getDeviceDetails(verification.userAgent)?.fullName,
      location:
        verification.location?.city ||
        verification.location?.country ||
        "Unknown location",
      logoUrl:
        "https://res.cloudinary.com/degc1ivlq/image/upload/v1778413633/SmartQ-512_twh0uk.png",
    });

    await sendEmail({
      to: user?.email,
      subject: "Login Verification Required",
      html,
    });

    res.cookie(
      "loginVerificationToken",
      rawToken,
      getCookieOptions(15 * 60 * 1000)
    );

    res.cookie(
      "loginVerificationUid",
      user._id.toString(),
      getCookieOptions(15 * 60 * 1000)
    );

    return res.status(200).json({
      success: true,
      message:
        "Verification email resent successfully",
    });

  } catch (error) {
    console.error(
      "Resend Login Verification Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to resend verification email",
    });
  }
};

export const getLoginVerificationDetails = async (req, res) => {
  try {
    const { token, uid } = req.query;

    if (!token || !uid) {
      return res.status(400).json({
        success: false,
        message: "Token and user ID are required",
      });
    }

    // hash incoming raw token
    const tokenHash = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    // find matching verification request
    const verification = await LoginVerification.findOne({
      user: uid,
      tokenHash,
      status: "PENDING",
    });

    if (!verification) {
      return res.status(404).json({
        success: false,
        message: "Invalid verification link",
      });
    }

    // check expiry
    if (verification.expiresAt < new Date()) {
      return res.status(400).json({
        success: false,
        message: "Verification link has expired",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Verification details fetched successfully",
      data: {
        location: verification.location,
        ipAddress: verification.ipAddress,
        userAgent: verification.userAgent,
        createdAt: verification.createdAt,
      },
    });
  } catch (error) {
    console.error("Get Login Verification Details Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const verifyLoginAction = async (req, res) => {
  try {
    const { token, uid, action } = req.body;

    if (!token || !uid || !action) {
      return res.status(400).json({
        success: false,
        message: "Token, user ID, and action are required",
      });
    }

    if (!["approve", "deny"].includes(action)) {
      return res.status(400).json({
        success: false,
        message: "Invalid action",
      });
    }

    const tokenHash = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const verification =
      await LoginVerification.findOne({
        user: uid,
        tokenHash,
        status: "PENDING",
      });

    if (!verification) {
      return res.status(404).json({
        success: false,
        message: "Invalid or expired verification link",
      });
    }

    if (verification.expiresAt < new Date()) {
      return res.status(400).json({
        success: false,
        message: "Verification link has expired",
      });
    }

    if (action === "deny") {
      verification.status = "DENIED";
      verification.deniedAt = new Date();
      await verification.save();

      return res.status(200).json({
        success: true,
        action: "deny",
        message:
          "Login blocked successfully. Please reset your password immediately.",
      });
    }

    verification.status = "APPROVED";
    verification.approvedAt = new Date();
    await verification.save();
    return res.status(200).json({
      success: true,
      action: "approve",
      message: "Login verified successfully",
    });
  } catch (error) {
    console.error(
      "Verify Login Action Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to process login verification",
    });
  }
};

export const checkLoginVerificationStatus = async (req, res) => {
  try {
    const { loginVerificationToken,loginVerificationUid } = req?.cookies;

    if (!loginVerificationToken || !loginVerificationUid) {
      return res.status(400).json({
        success: false,
        message: "Verification token and user ID is required",
      });
    }

    const tokenHash = crypto
      .createHash("sha256")
      .update(loginVerificationToken)
      .digest("hex");

    const verification = await LoginVerification.findOne({
      user: loginVerificationUid,
      tokenHash,
    });

    if (!verification) {
      clearLoginVerificationCookies(res);

      return res.status(404).json({
        success: false,
        status: "INVALID",
        message: "Verification request not found",
      });
    }

    if (verification.expiresAt < new Date()) {
      clearLoginVerificationCookies(res);

      return res.status(200).json({
        success: false,
        status: "EXPIRED",
        message: "Verification link expired",
      });
    }

    if (verification.status === "APPROVED") {
      const user = await User.findById(verification.user);

      if (!user) {
        clearLoginVerificationCookies(res);

        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      const security = await UserSecurity.findOne({
        user: verification.user,
      });

      let existingDevice = null;
      let similarDevice = null;
      let sameDeviceIdRecord = null;

      let deviceId = verification.deviceId;

      if (deviceId && verification.deviceSecret) {
        const device = await Device.findOne({
          user: user._id,
          deviceId,
        });
    
        if (device) {
          const isMatch = await bcrypt.compare(
            verification.deviceSecret,
            device.deviceSecretHash
          );
    
          if (isMatch) {
            existingDevice = device;
          }
        }
      }

      if (!existingDevice && deviceId) {
        sameDeviceIdRecord = await Device.findOne({
          user: user._id,
          deviceId,
        });
      }

      if (!existingDevice && !sameDeviceIdRecord && verification.userAgent) {
        similarDevice = await Device.findOne({
          user: user._id,
          userAgent: verification.userAgent,
          lastCountry: verification.location?.country || undefined,
        });
    
        /*
          If similar device is already trusted,
          treat it as NEW device.
    
          Prevents:
          incognito login
          â†’ replacing old trusted device
        */
        if (similarDevice?.isTrusted) {
          similarDevice = null;
        }
      }

      const finalDeviceId = deviceId || crypto.randomUUID();
      const newSecret = crypto.randomBytes(32).toString("hex");
      const newHash = await bcrypt.hash(newSecret, 12);

      await updateDeviceRecord(
        user,
        finalDeviceId,
        verification.ipAddress,
        verification.userAgent,
        existingDevice,
        sameDeviceIdRecord,
        similarDevice,
        verification.location?.country || null,
        newHash
      );

      setDeviceCookies(res, user, finalDeviceId, newSecret);

      security.lastLoginIp = verification.ipAddress;
      security.lastLoginCountry = verification.location?.country || null;
      security.lastLoginAt = new Date();
      await security.save();

      const session = await createSession(
        user,
        req,
        verification.ipAddress,
        verification.location?.toObject?.() || {},
        finalDeviceId
      );

      const { accessToken, refreshToken } = await issueTokens(user, session);

      clearLoginVerificationCookies(res);

      res.cookie(
        "accessToken",
        accessToken,
        getCookieOptions(24 * 60 * 60 * 1000)
      );

      res.cookie(
        "refreshToken",
        refreshToken,
        getCookieOptions(8 * 24 * 60 * 60 * 1000)
      );

      return res.status(200).json({
        success: true,
        status: "APPROVED",
        message: "Login approved successfully",
      });
    }

    return res.status(200).json({
      success: true,
      status: "PENDING",
      message: "Waiting for user approval",
    });
  } catch (error) {
    console.error(
      "Check Login Verification Status Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to check verification status",
    });
  }
};
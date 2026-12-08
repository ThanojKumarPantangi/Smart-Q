import bcrypt from "bcrypt";
import crypto from "crypto";
import User from "../../models/user/user.model.js";
import PasswordReset from "../../models/auth/passwordReset.model.js";
import { revokeAllUserSessions } from "../../services/auth/session.service.js";
import { sendEmail } from "../../utils/sendEmail.js";
import { resetPasswordTemplate } from "../../emailTemplates/resetPasswordTemplate.js";
import { validatePassword } from "../../utils/password.util.js";

const BCRYPT_ROUNDS = parseInt(process.env.BCRYPT_ROUNDS || "12", 10);

/**
 * Change Password
 * Requires old password
 */

export const changePasswordController = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    const user = await User.findById(req.user._id).select("+password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const isMatch = await bcrypt.compare(oldPassword, user.password);

    if (!isMatch) {
      return res.status(400).json({
        message: "Old password is incorrect",
      });
    }

    // prevent same password reuse
    const isSamePassword = await bcrypt.compare(
      newPassword,
      user.password
    );

    if (isSamePassword) {
      return res.status(400).json({
        message: "New password must be different from old password",
      });
    }

    // validate password strength
    const validpass = validatePassword(newPassword);

    if (!validpass.ok) {
      return res.status(400).json({
        message: validpass.reason,
      });
    }

    // hash new password
    user.password = await bcrypt.hash(
      newPassword,
      BCRYPT_ROUNDS
    );

    await user.save();

    // logout from all devices
    await revokeAllUserSessions(user._id);

    // clear current refresh token cookie
    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    });

    return res.status(200).json({
      message: "Password changed successfully. Please login again.",
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message || "Failed to change password",
    });
  }
};

/**
 * Change Phone Number
 */

export const changePhoneController = async (req, res) => {
  try {
    const { phone } = req.body;

    if (!phone) {
      return res.status(400).json({ message: "Phone number required" });
    }

    const existing = await User.findOne({ phone });
    if (existing) {
      return res.status(400).json({ message: "Phone number already in use" });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.phone = phone;
    user.isPhoneVerified = false;
    await user.save();

    // LOGOUT FROM ALL DEVICES
    await revokeAllUserSessions(user._id);

    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    });

    res.json({
      message:
        "Phone number updated. Please verify your phone number and login again.",
    });
  } catch {
    res.status(500).json({ message: "Failed to update phone number" });
  }
};

/**
 * Forgot Password resuable Email Sender
 */
export const createPasswordResetService = async (user) => {
  try {
    if (!user) {
      throw new Error("User not found");
    }

    // Generate raw reset token
    const rawToken = crypto
      .randomBytes(32)
      .toString("hex");

    // Store only hashed token in DB
    const tokenHash = crypto
      .createHash("sha256")
      .update(rawToken)
      .digest("hex");

    // Revoke old unused reset tokens
    await PasswordReset.updateMany(
      {
        user: user._id,
        used: false,
      },
      {
        used: true,
      }
    );

    // Create new password reset record
    await PasswordReset.create({
      user: user._id,
      tokenHash,
      expiresAt: new Date(
        Date.now() + 15 * 60 * 1000
      ), // 15 minutes
    });

    // Frontend reset URL
    const resetUrl =
      `${process.env.FRONTEND_URL}/reset-password?token=${rawToken}&email=${encodeURIComponent(
        user.email
      )}`;

    // Send reset email
    await sendEmail({
      to: user.email,
      subject: "Reset your password - Smart Q",
      html: resetPasswordTemplate({
        name: user.name,
        resetUrl,
      }),
    });

    return {
      success: true,
      message: "Password reset email sent successfully",
    };
  } catch (error) {
    console.error(
      "Create Password Reset Service Error:",
      error
    );

    throw new Error(
      "Failed to create password reset request"
    );
  }
};

/**
 * Forgot Password using EMAIL on login page
 */
export const forgotPasswordController = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }

    const user = await User.findOne({ email });

    // Do not reveal if email exists
    if (!user) {
      return res.status(200).json({
        success: true,
        message:
          "If the email exists, a reset link has been sent.",
      });
    }

    // Reusable password reset service
    await createPasswordResetService(user);

    return res.status(200).json({
      success: true,
      message:
        "If the email exists, a reset link has been sent.",
    });
  } catch (error) {
    console.error(
      "Forgot Password Controller Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to process request",
    });
  }
};

export const resetPasswordController = async (req, res) => {
  try {
    const { email, token, newPassword } = req.body;

    if (!email || !token || !newPassword) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      return res.status(400).json({
        message: "Invalid reset token",
      });
    }

    const validpass = validatePassword(newPassword);

    if (!validpass.ok) {
      return res.status(400).json({
        message: validpass.reason,
      });
    }

    const tokenHash = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const resetDoc = await PasswordReset.findOne({
      user: user._id,
      tokenHash,
      used: false,
      expiresAt: { $gt: new Date() },
    });

    if (!resetDoc) {
      return res.status(400).json({
        message: "Invalid or expired reset token",
      });
    }

    // update password first
    user.password = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);

    await user.save();

    // mark token used only after successful password update
    resetDoc.used = true;

    await resetDoc.save();

    // revoke all sessions + refresh tokens
    await revokeAllUserSessions(user._id);

    return res.status(200).json({
      message: "Password reset successful. Please login again.",
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message || "Failed to reset password",
    });
  }
};

/**
 * Forgot Password using UID on EMAIL VERIFICATION PAGE (ON HIGH RISK)
 * Trigger password reset using verified user ID
 * after a denied high-risk login verification request.
 */
export const sendSecurityPasswordReset =async (req, res) => {
  try {
    const { uid } = req.body;

    if (!uid) {
      return res.status(400).json({
        success: false,
        message: "User ID is required",
      });
    }

    const user = await User.findById(uid);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    await createPasswordResetService(user);

    return res.status(200).json({
      success: true,
      message:
        "Password reset email sent successfully",
    });
  } catch (error) {

    return res.status(500).json({
      success: false,
      message:
        "Failed to send password reset email",
    });
  }
};
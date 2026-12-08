import PatientProfile from "../../models/user/patientProfile.model.js";
import User from "../../models/user/user.model.js";

export const getPatientProfileByUserId = async (userId) => {
  const user = await User.findById(userId)
    .select("name email phone role isPhoneVerified createdAt");
  if (!user) {
    throw new Error("User not found");
  }

  if (user.role !== "PATIENT") {
    throw new Error("Only patients have patient profiles");
  }

  const profile = await PatientProfile.findOne({ userId });

  if (!profile) {
    throw new Error("Patient profile not found");
  }

  return {
    user,
    profile,
  };
};

export const getPatientProfileForDoctor = async (patientUserId) => {
  const user = await User.findById(patientUserId)
    .select("name phone role isPhoneVerified");

  if (!user) {
    throw new Error("Patient not found");
  }

  if (user.role !== "PATIENT") {
    throw new Error("User is not a patient");
  }

  const profile = await PatientProfile.findOne({ userId: patientUserId });

  if (!profile) {
    throw new Error("Patient profile not found");
  }

  return {
    user,
    profile,
  };
};

export const updatePatientProfile = async (userId, updateData) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new Error("User not found");
  }

  if (user.role !== "PATIENT") {
    throw new Error("Only patients can update this profile");
  }

  // ---------------- USER FIELDS ----------------
  const userUpdates = {};

  if (updateData.name) {
    userUpdates.name = updateData.name.trim();
  }

  if (updateData.email) {
    userUpdates.email = updateData.email.trim();
  }

  if (Object.keys(userUpdates).length > 0) {
    await User.findByIdAndUpdate(userId, userUpdates, {
      returnDocument: "after",
      runValidators: true,
    });
  }

  // ---------------- PATIENT PROFILE FIELDS ----------------
  const profileUpdates = {};

  if (updateData.dateOfBirth) {
    profileUpdates.dateOfBirth =
      updateData.dateOfBirth.split("T")[0];
  }

  if (updateData.gender) {
    profileUpdates.gender = updateData.gender;
  }

  if (updateData.bloodGroup) {
    profileUpdates.bloodGroup = updateData.bloodGroup;
  }

  // ---------------- EMERGENCY CONTACT VALIDATION ----------------
  if (updateData.emergencyContact) {
    const emergencyContact = {
      ...updateData.emergencyContact,
    };

    // validate phone
    if (emergencyContact.phone) {
      const cleanedPhone =
        emergencyContact.phone.replace(/\D/g, "");

      if (!/^\d{10}$/.test(cleanedPhone)) {
        throw new Error(
          "Emergency contact phone must be exactly 10 digits"
        );
      }

      emergencyContact.phone = cleanedPhone;
    }

    profileUpdates.emergencyContact = emergencyContact;
  }

  if (updateData.address) {
    profileUpdates.address = updateData.address.trim();
  }

  // ---------------- CHECK EXISTING PROFILE ----------------
  const existingProfile = await PatientProfile.findOne({
    userId,
  });

  // ---------------- CREATE PROFILE ----------------
  if (!existingProfile) {
    const profile = await PatientProfile.create({
      userId,
      ...profileUpdates,
    });

    return profile;
  }

  // ---------------- UPDATE PROFILE ----------------
  const updatedProfile =
    await PatientProfile.findOneAndUpdate(
      { userId },
      {
        $set: profileUpdates,
      },
      {
        returnDocument: "after",
        runValidators: true,
      }
    );

  return updatedProfile;
};
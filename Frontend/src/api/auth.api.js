import api from "./axios";

export const signupApi = (data) => {
  return api.post("/api/auth/signup", data);
};

export const meApi=()=>{
  return api.get("/api/auth/me")
}

export const doctorSignupApi = (data) => {
  return api.post("/api/auth/doctor-signup", data);
};

export const loginApi = (data, config = {}) => {
  return api.post("/api/auth/login", data, config);
};

export const sendotp = (data) => {
  return api.post("/api/otp/send", data);
};

export const resendLoginVerificationApi = () => {
  return api.post("/api/auth/resend-login-verification");
}

export const verifyLoginActionApi = ({
  token,
  uid,
  action,
}) => {
  return api.post(
    "/api/auth/verify-login-action",
    {
      token,
      uid,
      action,
    }
  );
};

export const checkLoginVerificationStatusApi = () => {
  return api.get("/api/auth/check-login-verification",);
};

export const getLoginVerificationDetailsApi = ({
  token,
  uid,
}) => {
  return api.get(
    "/api/auth/get-login-verification",
    { params: {token,uid} }
  );
};

export const verifyotp = (data) => {
  return api.post("/api/otp/verify", data);
};

export const setupmfa = (data, config = {}) => {
  return api.post("/api/auth/setup-mfa", data, config);
};

export const confirmmfa = (data, config = {}) => {
  return api.post("/api/auth/confirm-mfa", data, config);
};

export const verifymfaApi = (data, config = {}) => {
  return api.post("/api/auth/verify-mfa", data, config);
};

export const recoveryMfaApi = (data) => {
  return api.post("/api/auth/recover-mfa",data);
};

export const resetMfaApi = (userId) => {
  return api.post(`/api/auth/admin/reset-mfa/${userId}`);
}

export const recoveryprevewApi = (data) => {
  return api.post("/api/auth/recovery-preview", data);
};


export const changePasswordControllerApi = (data) => {
  return api.patch("/api/users/change-password", data);
};

export const toggleTwoStepControllerApi=(data)=>{
  return api.post("/api/auth/toggle-mfa",data)
}
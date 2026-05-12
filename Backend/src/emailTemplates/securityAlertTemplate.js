export const securityAlertTemplate = ({
  userName,
  ip,
  country,
  deviceId,
  riskLevel,
  riskScore,
  riskColor,
  riskBg,
}) => {
  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Security Alert</title>
  </head>

  <body
    style="
      margin:0;
      padding:0;
      background-color:#f8fafc;
      font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;
      -webkit-font-smoothing:antialiased;
    "
  >
    <table
      width="100%"
      cellpadding="0"
      cellspacing="0"
      style="padding:40px 20px; background-color:#f8fafc;"
    >
      <tr>
        <td align="center">
          <table
            width="100%"
            cellpadding="0"
            cellspacing="0"
            style="
              background:#ffffff;
              border-radius:16px;
              overflow:hidden;
              box-shadow:0 10px 40px -10px rgba(0,0,0,0.08);
              max-width:600px;
              width:100%;
              border:1px solid #e2e8f0;
            "
          >
            <!-- Header -->
            <tr>
              <td
                style="
                  background: linear-gradient(90deg, #0f172a, #1e293b);
                  padding:22px 22px;
                "
              >
                <div
                  style="
                    color:#ffffff;
                    font-size:14px;
                    font-weight:800;
                    letter-spacing:1px;
                    text-transform:uppercase;
                  "
                >
                  Smart Q
                </div>

                <div
                  style="
                    color:#ffffff;
                    font-size:22px;
                    font-weight:900;
                    margin-top:6px;
                  "
                >
                  Security Alert 🛡️
                </div>

                <div
                  style="
                    color:rgba(255,255,255,0.92);
                    font-size:13px;
                    margin-top:6px;
                  "
                >
                  We detected a new login activity on your account.
                </div>
              </td>
            </tr>

            <!-- Body -->
            <tr>
              <td style="padding:40px 32px;">
                <p
                  style="
                    margin:0 0 16px 0;
                    font-size:16px;
                    color:#334155;
                    font-weight:500;
                  "
                >
                  Hi ${userName || "User"},
                </p>

                <p
                  style="
                    margin:0 0 24px 0;
                    font-size:15px;
                    color:#475569;
                    line-height:1.6;
                  "
                >
                  We detected a new login activity on your account.
                  If this was you, no further action is needed.
                </p>

                <!-- Details Table -->
                <table
                  width="100%"
                  cellpadding="12"
                  cellspacing="0"
                  style="
                    background:#f8fafc;
                    border-radius:12px;
                    font-size:14px;
                    color:#334155;
                    border:1px solid #e2e8f0;
                  "
                >
                  <tr>
                    <td
                      style="
                        border-bottom:1px solid #e2e8f0;
                        width:35%;
                      "
                    >
                      <strong>IP Address:</strong>
                    </td>
                    <td
                      style="
                        border-bottom:1px solid #e2e8f0;
                        color:#0f172a;
                      "
                    >
                      ${ip || "Unknown"}
                    </td>
                  </tr>

                  <tr>
                    <td style="border-bottom:1px solid #e2e8f0;">
                      <strong>Location:</strong>
                    </td>
                    <td
                      style="
                        border-bottom:1px solid #e2e8f0;
                        color:#0f172a;
                      "
                    >
                      ${country || "Unknown"}
                    </td>
                  </tr>

                  <tr>
                    <td style="border-bottom:1px solid #e2e8f0;">
                      <strong>Device ID:</strong>
                    </td>
                    <td
                      style="
                        border-bottom:1px solid #e2e8f0;
                        color:#0f172a;
                      "
                    >
                      ${deviceId || "Unknown"}
                    </td>
                  </tr>

                  <tr>
                    <td>
                      <strong>Risk Level:</strong>
                    </td>
                    <td>
                      <span
                        style="
                          background-color:${riskBg};
                          color:${riskColor};
                          padding:4px 12px;
                          border-radius:9999px;
                          font-weight:600;
                          font-size:13px;
                          display:inline-block;
                          border:1px solid ${riskColor}30;
                        "
                      >
                        ${riskLevel} (${riskScore})
                      </span>
                    </td>
                  </tr>
                </table>

                ${
                  riskLevel === "High"
                    ? `
                <div
                  style="
                    margin-top:28px;
                    background:#fef2f2;
                    border-left:4px solid #ef4444;
                    padding:16px;
                    border-radius:0 8px 8px 0;
                  "
                >
                  <p
                    style="
                      margin:0 0 12px 0;
                      color:#991b1b;
                      font-weight:600;
                      font-size:15px;
                    "
                  >
                    ⚠️ Suspicious Activity Detected
                  </p>

                  <p
                    style="
                      margin:0 0 8px 0;
                      color:#7f1d1d;
                      font-size:14px;
                    "
                  >
                    We strongly recommend taking these steps:
                  </p>

                  <ul
                    style="
                      color:#7f1d1d;
                      font-size:14px;
                      margin:0;
                      padding-left:20px;
                      line-height:1.6;
                    "
                  >
                    <li>Change your password immediately</li>
                    <li>Enable Two-Step Verification</li>
                    <li>Review active sessions</li>
                  </ul>
                </div>
                `
                    : ""
                }

                <p
                  style="
                    margin-top:32px;
                    font-size:14px;
                    color:#64748b;
                    line-height:1.6;
                    text-align:center;
                    border-top:1px solid #e2e8f0;
                    padding-top:24px;
                  "
                >
                  If you did not perform this action, please secure your
                  account immediately.
                </p>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td
                style="
                  background:#f1f5f9;
                  padding:24px;
                  text-align:center;
                "
              >
                <p
                  style="
                    margin:0;
                    font-size:12px;
                    color:#94a3b8;
                    line-height:1.5;
                  "
                >
                  This is an automated security notification.<br />
                  Please do not reply to this email.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
  </html>
  `;
};
export const loginVerificationTemplate = ({
  name,
  verifyUrl,
  device = "Unknown device",
  location = "Unknown location",
  time = new Date().toLocaleString(),
  logoUrl = "https://res.cloudinary.com/degc1ivlq/image/upload/v1778413633/SmartQ-512_twh0uk.png",
}) => {
  const year = new Date().getFullYear();
  const refId = `REF-${Math.floor(Math.random() * 10000000)}`;

  return `
    <!DOCTYPE html>
    <html lang="en" xmlns="http://www.w3.org/1999/xhtml">
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width" />
      <meta http-equiv="X-UA-Compatible" content="IE=edge" />
      <meta name="x-apple-disable-message-reformatting" />
      <meta name="format-detection" content="telephone=no,address=no,email=no,date=no,url=no" />
      <title>Login Verification Required</title>

      <style>
        html, body {
          margin: 0 !important;
          padding: 0 !important;
          width: 100% !important;
          height: 100% !important;
          background: #F1F5F9;
        }

        * {
          -ms-text-size-adjust: 100%;
          -webkit-text-size-adjust: 100%;
        }

        table, td {
          border-collapse: collapse !important;
          border-spacing: 0 !important;
          mso-table-lspace: 0pt !important;
          mso-table-rspace: 0pt !important;
        }

        img {
          -ms-interpolation-mode: bicubic;
        }

        a {
          text-decoration: none;
        }

        @media screen and (max-width: 600px) {
          .email-container {
            width: 100% !important;
          }

          .px {
            padding-left: 18px !important;
            padding-right: 18px !important;
          }

          .title {
            font-size: 22px !important;
            line-height: 30px !important;
          }

          .text {
            font-size: 15px !important;
            line-height: 23px !important;
          }
        }
      </style>
    </head>

    <body>
      <center style="width:100%; background:#F1F5F9;">

        <!-- PREHEADER -->
        <div style="
          display:none;
          font-size:1px;
          line-height:1px;
          max-height:0;
          max-width:0;
          opacity:0;
          overflow:hidden;
        ">
          Secure login verification for your account. This request expires in 15 minutes.
        </div>

        <table
          role="presentation"
          width="600"
          style="width:600px; max-width:600px;"
          class="email-container"
        >

          <!-- TOP SPACE -->
          <tr>
            <td height="36">&nbsp;</td>
          </tr>

          <!-- BRAND -->
          <tr>
            <td align="center" style="padding-bottom:18px;">
              <table role="presentation">
                <tr>
                  <td>
                    <img
                      src="${logoUrl}"
                      width="38"
                      height="38"
                      alt="Brand Logo"
                      style="
                        display:block;
                        width:38px;
                        height:38px;
                        border-radius:10px;
                        border:1px solid rgba(100,116,139,0.25);
                        background:#ffffff;
                      "
                    />
                  </td>

                  <td style="
                    padding-left:10px;
                    font-family: Arial, Helvetica, sans-serif;
                    font-size:13px;
                    font-weight:800;
                    color:#64748B;
                    letter-spacing:1.5px;
                    text-transform:uppercase;
                  ">
                    Secure Login
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- MAIN CARD -->
          <tr>
            <td style="
              background:#ffffff;
              border-radius:18px;
              overflow:hidden;
              box-shadow:0 10px 30px rgba(15,23,42,0.10);
            ">

              <!-- ACCENT BAR -->
              <table width="100%">
                <tr>
                  <td style="
                    height:8px;
                    background:linear-gradient(90deg, #2563EB, #6366F1);
                  ">
                    &nbsp;
                  </td>
                </tr>
              </table>

              <!-- CONTENT -->
              <table width="100%">
                <tr>
                  <td class="px" style="padding:38px 42px;">

                    <!-- ICON -->
                    <table align="center" style="margin:auto;">
                      <tr>
                        <td style="
                          background:#DBEAFE;
                          border-radius:999px;
                          padding:16px;
                          border:1px solid #BFDBFE;
                        ">
                          <div style="font-size:30px;">🔐</div>
                        </td>
                      </tr>
                    </table>

                    <!-- TITLE -->
                    <div
                      class="title"
                      style="
                        margin-top:18px;
                        text-align:center;
                        font-family: Arial, Helvetica, sans-serif;
                        font-size:26px;
                        line-height:34px;
                        font-weight:900;
                        color:#0F172A;
                      "
                    >
                      Login Verification Required
                    </div>

                    <!-- SUBTEXT -->
                    <div
                      class="text"
                      style="
                        margin-top:12px;
                        text-align:center;
                        font-family: Arial, Helvetica, sans-serif;
                        font-size:16px;
                        line-height:24px;
                        color:#475569;
                      "
                    >
                      Hi <strong style="color:#0F172A;">
                        ${name || "User"}
                      </strong>,
                      <br /><br />

                      We detected a login attempt on your account.

                      If this was you, please approve the login securely using the button below.
                    </div>

                    <!-- BUTTON -->
                    <table
                      align="center"
                      style="margin:auto; margin-top:22px;"
                    >
                      <tr>
                        <td style="
                          border-radius:12px;
                          background:#2563EB;
                        ">
                          <a
                            href="${verifyUrl}"
                            target="_blank"
                            style="
                              display:block;
                              padding:14px 28px;
                              font-family: Arial, Helvetica, sans-serif;
                              font-size:16px;
                              font-weight:800;
                              color:#ffffff;
                              border-radius:12px;
                              background:#2563EB;
                              border:1px solid #2563EB;
                            "
                          >
                            Approve Login →
                          </a>
                        </td>
                      </tr>
                    </table>

                    <!-- EXPIRY -->
                    <table width="100%" style="margin-top:22px;">
                      <tr>
                        <td style="
                          background:#F8FAFC;
                          border:1px solid #E2E8F0;
                          border-radius:14px;
                          padding:14px;
                        ">
                          <div style="
                            font-family: Arial, Helvetica, sans-serif;
                            font-size:13px;
                            line-height:20px;
                            color:#475569;
                          ">
                            ⏳ This approval link expires in
                            <strong style="color:#0F172A;">
                              15 minutes
                            </strong>.
                          </div>
                        </td>
                      </tr>
                    </table>

                    <!-- REQUEST DETAILS -->
                    <table width="100%" style="margin-top:18px;">
                      <tr>
                        <td style="
                          border:1px solid #E2E8F0;
                          border-radius:14px;
                          background:#ffffff;
                          padding:16px;
                        ">
                          <div style="
                            font-family: Arial, Helvetica, sans-serif;
                            font-size:12px;
                            font-weight:900;
                            letter-spacing:1px;
                            text-transform:uppercase;
                            color:#64748B;
                          ">
                            Login Attempt Details
                          </div>

                          <table width="100%" style="margin-top:10px;">
                            <tr>
                              <td style="
                                width:32%;
                                font-size:13px;
                                color:#94A3B8;
                                padding:4px 0;
                              ">
                                Device
                              </td>
                              <td style="
                                font-size:13px;
                                color:#334155;
                                font-weight:700;
                                padding:4px 0;
                              ">
                                ${device}
                              </td>
                            </tr>

                            <tr>
                              <td style="
                                font-size:13px;
                                color:#94A3B8;
                                padding:4px 0;
                              ">
                                Location
                              </td>
                              <td style="
                                font-size:13px;
                                color:#334155;
                                font-weight:700;
                                padding:4px 0;
                              ">
                                ${location}
                              </td>
                            </tr>

                            <tr>
                              <td style="
                                font-size:13px;
                                color:#94A3B8;
                                padding:4px 0;
                              ">
                                Time
                              </td>
                              <td style="
                                font-size:13px;
                                color:#334155;
                                font-weight:700;
                                padding:4px 0;
                              ">
                                ${time}
                              </td>
                            </tr>
                          </table>
                        </td>
                      </tr>
                    </table>

                    <!-- SECURITY WARNING -->
                    <table width="100%" style="margin-top:18px;">
                      <tr>
                        <td style="
                          border-left:4px solid #DC2626;
                          background:#FEF2F2;
                          padding:14px;
                          border-radius:12px;
                        ">
                          <div style="
                            font-family: Arial, Helvetica, sans-serif;
                            font-size:13px;
                            line-height:20px;
                            color:#991B1B;
                          ">
                            <strong>Didn't request this?</strong>
                            If this wasn't you, do not approve this login.
                            Change your password immediately and review account activity.
                          </div>
                        </td>
                      </tr>
                    </table>

                    <!-- DIVIDER -->
                    <div style="
                      margin-top:26px;
                      height:1px;
                      background:#E2E8F0;
                    "></div>

                    <!-- FALLBACK LINK -->
                    <div style="
                      margin-top:18px;
                      font-family: Arial, Helvetica, sans-serif;
                      font-size:13px;
                      color:#64748B;
                    ">
                      Having trouble with the button? Copy and paste this link:
                    </div>

                    <div style="
                      margin-top:10px;
                      font-family: monospace;
                      font-size:12px;
                      line-height:18px;
                      color:#2563EB;
                      word-break:break-all;
                      background:#F1F5F9;
                      border:1px solid #E2E8F0;
                      padding:12px;
                      border-radius:12px;
                    ">
                      <a
                        href="${verifyUrl}"
                        style="
                          color:#2563EB;
                          text-decoration:underline;
                        "
                      >
                        ${verifyUrl}
                      </a>
                    </div>

                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- FOOTER -->
          <tr>
            <td style="padding:22px 10px 40px 10px;">
              <div style="
                text-align:center;
                font-family: Arial, Helvetica, sans-serif;
                font-size:12px;
                line-height:18px;
                color:#94A3B8;
              ">
                © ${year} Your Company. All rights reserved.
              </div>

              <div style="
                margin-top:12px;
                text-align:center;
                font-family: Arial, Helvetica, sans-serif;
                font-size:11px;
                line-height:16px;
                color:#CBD5E1;
              ">
                This is an automated security email. Please do not reply.
                <br />
                Ref ID: ${refId}
              </div>
            </td>
          </tr>

        </table>
      </center>
    </body>
    </html>
    `;
  };
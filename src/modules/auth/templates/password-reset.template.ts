import { escapeHtml } from "./index.ts";

export const getPasswordResetTemplate = (
  name: string,
  resetCode: string,
  expireMinutes: number,
): string => {
  return `
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Password Reset</title>
      </head>

      <body style="
        margin: 0;
        padding: 0;
        background-color: #f4f4f7;
        font-family: Arial, Helvetica, sans-serif;
      ">
        <table
          role="presentation"
          width="100%"
          cellspacing="0"
          cellpadding="0"
          border="0"
          style="padding: 40px 15px;"
        >
          <tr>
            <td align="center">
              <table
                role="presentation"
                width="100%"
                cellspacing="0"
                cellpadding="0"
                border="0"
                style="
                  max-width: 500px;
                  background-color: #ffffff;
                  border-radius: 8px;
                  padding: 35px;
                "
              >
                <tr>
                  <td>
                    <h2 style="
                      margin: 0 0 20px;
                      color: #222222;
                      font-size: 24px;
                    ">
                      Reset Your Password
                    </h2>

                    <p style="
                      color: #555555;
                      font-size: 15px;
                      line-height: 1.6;
                    ">
                      Hello ${escapeHtml(name)},
                    </p>

                    <p style="
                      color: #555555;
                      font-size: 15px;
                      line-height: 1.6;
                    ">
                      We received a request to reset your password.
                      Use the verification code below to continue.
                    </p>

                    <div style="
                      margin: 30px 0;
                      padding: 20px;
                      background-color: #f4f4f7;
                      border-radius: 8px;
                      text-align: center;
                    ">
                      <p style="
                        margin: 0 0 10px;
                        color: #777777;
                        font-size: 13px;
                      ">
                        Your password reset code
                      </p>

                      <h1 style="
                        margin: 0;
                        color: #222222;
                        font-size: 32px;
                        letter-spacing: 8px;
                      ">
                        ${resetCode}
                      </h1>
                    </div>

                    <p style="
                      color: #555555;
                      font-size: 14px;
                      line-height: 1.6;
                    ">
                      This code will expire in
                      <strong>${expireMinutes} minutes</strong>.
                      Do not share this code with anyone.
                    </p>

                    <p style="
                      color: #555555;
                      font-size: 14px;
                      line-height: 1.6;
                    ">
                      If you did not request a password reset,
                      you can safely ignore this email.
                      Your password will remain unchanged.
                    </p>

                    <hr style="
                      margin: 30px 0 20px;
                      border: none;
                      border-top: 1px solid #eeeeee;
                    " />

                    <p style="
                      margin: 0;
                      color: #999999;
                      font-size: 12px;
                      text-align: center;
                    ">
                      This is an automated email. Please do not reply.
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

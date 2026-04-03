import nodemailer from "nodemailer";
import { appConfig } from "../config/app.config";

const transporter = nodemailer.createTransport({
  host: appConfig.email.HOST,
  port: appConfig.email.PORT,
  secure: false, // true for 465, false for other ports (STARTTLS)
  auth: {
    user: appConfig.email.USER,
    pass: appConfig.email.PASS,
  },
});

export interface SendOtpEmailOptions {
  to: string;
  otp: string;
  firstName: string;
}

export const sendOtpEmail = async ({
  to,
  otp,
  firstName,
}: SendOtpEmailOptions): Promise<void> => {
  const expiresInMinutes = appConfig.otp.EXPIRES_IN_MINUTES;

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
        <title>Password Reset OTP</title>
      </head>
      <body style="margin:0;padding:0;background:#0a0a0f;font-family:'Segoe UI',sans-serif;">
        <table width="100%" cellpadding="0" cellspacing="0" style="background:#0a0a0f;padding:40px 20px;">
          <tr>
            <td align="center">
              <table width="500" cellpadding="0" cellspacing="0" style="background:#111118;border:1px solid #2a2a35;border-radius:16px;overflow:hidden;max-width:500px;width:100%;">
                <!-- Header -->
                <tr>
                  <td style="background:linear-gradient(135deg,#6c63ff,#a78bfa);padding:36px;text-align:center;">
                    <div style="font-size:36px;margin-bottom:8px;">⬡</div>
                    <h1 style="color:#fff;margin:0;font-size:22px;font-weight:700;letter-spacing:-0.5px;">
                      Password Reset
                    </h1>
                  </td>
                </tr>
                <!-- Body -->
                <tr>
                  <td style="padding:36px;">
                    <p style="color:#8888a8;font-size:15px;margin:0 0 8px 0;">
                      Hi <strong style="color:#f0f0ff;">${firstName}</strong>,
                    </p>
                    <p style="color:#8888a8;font-size:15px;margin:0 0 28px 0;line-height:1.6;">
                      We received a request to reset your password. Use the OTP below to proceed.
                      This code is valid for <strong style="color:#f0f0ff;">${expiresInMinutes} minutes</strong>.
                    </p>

                    <!-- OTP Box -->
                    <div style="background:#18181f;border:1.5px solid #6c63ff;border-radius:12px;padding:28px;text-align:center;margin-bottom:28px;">
                      <p style="color:#8888a8;font-size:12px;text-transform:uppercase;letter-spacing:2px;margin:0 0 12px 0;">
                        Your OTP Code
                      </p>
                      <div style="font-size:42px;font-weight:800;letter-spacing:12px;color:#f0f0ff;font-family:'Courier New',monospace;">
                        ${otp}
                      </div>
                    </div>

                    <p style="color:#8888a8;font-size:13px;line-height:1.6;margin:0;">
                      If you didn't request a password reset, you can safely ignore this email.
                      Your password will <strong style="color:#f0f0ff;">not</strong> be changed.
                    </p>
                  </td>
                </tr>
                <!-- Footer -->
                <tr>
                  <td style="padding:20px 36px;border-top:1px solid #2a2a35;text-align:center;">
                    <p style="color:#555570;font-size:12px;margin:0;">
                      © ${new Date().getFullYear()} AuthApp · This is an automated email, please do not reply.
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

  await transporter.sendMail({
    from: appConfig.email.FROM,
    to,
    subject: `${otp} — Your Password Reset OTP (valid ${expiresInMinutes} min)`,
    html,
  });
};


import nodemailer from "nodemailer";

const createTransporter = () => {
  const { EMAIL_USER, EMAIL_APP_PASSWORD } = process.env;

  if (!EMAIL_USER || !EMAIL_APP_PASSWORD) {
    throw new Error("Gmail environment variables are missing");
  }

  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: EMAIL_USER,
      pass: EMAIL_APP_PASSWORD,
    },
  });
};

export const sendResetEmail = async (
  email: string,
  resetLink: string
) => {
  const transporter = createTransporter();
  const { EMAIL_USER } = process.env;

  await transporter.sendMail({
    from: `"ChatSphere" <${EMAIL_USER}>`,
    to: email,
    subject: "ChatSphere - Reset Your Password",
    html: `
      <div style="font-family: Arial; max-width: 500px; margin: auto;">
        <h2>Reset Your ChatSphere Password</h2>
        <p>We received a request to reset your password.</p>
        <p>Click below to create a new password:</p>
        <a href="${resetLink}"
           style="background: #6c5ce7; color: white;
           padding: 12px 20px; text-decoration: none;
           border-radius: 6px; display: inline-block;">
          Reset Password
        </a>
        <p>This link expires in 15 minutes.</p>
        <p>If you didn't request this, ignore this email.</p>
      </div>
    `,
  });
};

export const sendEmailChangeVerification = async (
  email: string,
  verificationLink: string
) => {
  const transporter = createTransporter();
  const { EMAIL_USER } = process.env;

  await transporter.sendMail({
    from: `"ChatSphere" <${EMAIL_USER}>`,
    to: email,
    subject: "ChatSphere - Verify Your New Email",
    html: `
      <div style="font-family: Arial; max-width: 500px; margin: auto;">
        <h2>Verify Your New Email Address</h2>
        <p>You requested to change your ChatSphere email address.</p>
        <p>Click below to verify your new email:</p>
        <a href="${verificationLink}"
           style="background: #00A99B; color: white;
           padding: 12px 20px; text-decoration: none;
           border-radius: 6px; display: inline-block;">
          Verify Email
        </a>
        <p>This verification link expires in 15 minutes.</p>
        <p>If you didn't request this change, you can ignore this email.</p>
      </div>
    `,
  });
};

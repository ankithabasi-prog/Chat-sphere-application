
import nodemailer from "nodemailer";

export const sendResetEmail = async (
  email: string,
  resetLink: string
) => {
  const { EMAIL_USER, EMAIL_APP_PASSWORD } = process.env;

  if (!EMAIL_USER || !EMAIL_APP_PASSWORD) {
    throw new Error("Gmail environment variables are missing");
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: EMAIL_USER,
      pass: EMAIL_APP_PASSWORD,
    },
  });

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


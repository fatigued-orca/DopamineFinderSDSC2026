import nodemailer from 'nodemailer';

type PasswordResetEmailInput = {
  to: string;
  resetLink: string;
};

export async function sendPasswordResetEmail({ to, resetLink }: PasswordResetEmailInput): Promise<void> {
  const user = process.env.SMTP_USER?.trim();
  const password = process.env.SMTP_PASS?.trim();

  if (!user || !password) {
    throw new Error(
      'Password reset email is not configured. Set SMTP_USER and SMTP_PASS to a Gmail address and Google app password.',
    );
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST?.trim() || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT || 465),
    secure: process.env.SMTP_SECURE !== 'false',
    auth: {
      user,
      pass: password,
    },
  });

  await transporter.sendMail({
    from: process.env.SMTP_FROM?.trim() || `DPMN <${user}>`,
    to,
    subject: 'Reset your DPMN password',
    text: `Use this link to change your DPMN password. It expires in 30 minutes: ${resetLink}`,
    html: [
      '<h2>Reset your DPMN password</h2>',
      '<p>Click the link below to choose a new password. This link expires in 30 minutes.</p>',
      `<p><a href="${resetLink}">Change my password</a></p>`,
      '<p>If you did not request this change, you can ignore this email.</p>',
    ].join(''),
  });
}

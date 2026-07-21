import nodemailer from 'nodemailer';

type PasswordResetEmailInput = {
  to: string;
  resetLink: string;
};

function hasSmtpConfig(): boolean {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_PORT && process.env.SMTP_USER && process.env.SMTP_PASS);
}

export async function sendPasswordResetEmail({ to, resetLink }: PasswordResetEmailInput): Promise<void> {
  if (!hasSmtpConfig()) {
    console.log(`Password reset link for ${to}: ${resetLink}`);
    return;
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  await transporter.sendMail({
    from: process.env.SMTP_FROM ?? process.env.SMTP_USER,
    to,
    subject: 'Change your DPMN password',
    text: `Use this link to change your password: ${resetLink}`,
    html: `<p>Use this link to change your password:</p><p><a href="${resetLink}">${resetLink}</a></p>`,
  });
}

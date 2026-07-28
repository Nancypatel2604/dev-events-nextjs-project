import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
    service: "gmail",

    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

export async function sendVerificationEmail(
    email: string,
    verifyCode: string
) {
    try {
        await transporter.sendMail({
            from: `"DevEvent" <${process.env.EMAIL_USER}>`,

            to: email,

            subject: "Verify Your DevEvent Account",

            html: `
        <div style="font-family:Arial,sans-serif;padding:30px;max-width:600px;margin:auto">

          <h2 style="color:#16a34a">
            Welcome to DevEvent 🎉
          </h2>

          <p>
            Thank you for signing up.
          </p>

          <p>
            Use the verification code below to verify your account.
          </p>

          <div
            style="
              font-size:36px;
              font-weight:bold;
              letter-spacing:8px;
              text-align:center;
              background:#f3f4f6;
              padding:20px;
              border-radius:10px;
              margin:30px 0;
            "
          >
            ${verifyCode}
          </div>

          <p>
            This code expires in
            <strong>10 minutes</strong>.
          </p>

          <p>
            If you didn't create this account,
            you can safely ignore this email.
          </p>

        </div>
      `,
        });

        return {
            success: true,
            message: "Verification email sent.",
        };
    } catch (error) {
        console.error(error);

        return {
            success: false,
            message: "Failed to send verification email.",
        };
    }
}

export async function sendResetPasswordEmail(
    email: string,
    resetLink: string
) {
    try {
        await transporter.sendMail({
            from: `"DevEvent" <${process.env.EMAIL_USER}>`,

            to: email,

            subject: "Reset Your Password",

            html: `
        <div style="font-family:Arial,sans-serif;padding:30px;max-width:600px;margin:auto">

          <h2 style="color:#16a34a">
            Reset Password
          </h2>

          <p>
            Click the button below to reset your password.
          </p>

          <a
            href="${resetLink}"
            style="
              display:inline-block;
              padding:14px 28px;
              background:#16a34a;
              color:white;
              text-decoration:none;
              border-radius:8px;
              margin:25px 0;
            "
          >
            Reset Password
          </a>

          <p>
            This link expires in
            <strong>15 minutes</strong>.
          </p>

          <p>
            If you didn't request this,
            simply ignore this email.
          </p>

        </div>
      `,
        });

        return {
            success: true,
            message: "Reset password email sent.",
        };
    } catch (error) {
        console.error(error);

        return {
            success: false,
            message: "Failed to send reset email.",
        };
    }
}
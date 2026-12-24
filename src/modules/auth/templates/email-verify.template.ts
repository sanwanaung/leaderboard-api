import { escapeHtml } from "./index.ts";

export const getEmailVerifyTemplate = (
  name: string,
  verifyLink: URL,
  expireTime: number,
) => {
  return `
    html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Email Verification</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: Arial, Helvetica, sans-serif;
            padding: 1.5rem;
            color: #444a5b;
            background-color: #f5f7fa;
            line-height: 1.6;
        }

        a:hover,
        a:focus {
            background-color: #007ac7 !important;
        }
    </style>
</head>
<body>
    <div
        style="
            max-width: 500px;
            margin: 2rem auto;
            padding: 2rem;
            background-color: #ffffff;
            border-radius: 12px;
        "
    >
        <h1
            style="
                text-align: center;
                color: #0094f0;
                margin-bottom: 2rem;
                font-size: 1.8rem;
            "
        >
            Email Verification
        </h1>

        <h4 style="margin-bottom: 1rem; font-size: 1.2rem;">
            Dear ${escapeHtml(name)},
        </h4>

        <p style="font-size: 1rem; margin-bottom: 1rem;">
            Thank you for joining our community! We're excited to have you
            on board.
        </p>

        <p style="font-size: 1rem; margin-bottom: 1.5rem;">
            Before you get started, please verify your email address to
            help secure your account.
        </p>

        <p style="font-size: 1rem; margin-bottom: 1.5rem;">
            Click the button below to complete your email verification:
        </p>

        <div style="text-align: center; margin: 2rem 0;">
            <a
                href="${verifyLink}"
                target="_blank"
                rel="noopener noreferrer"
                style="
                    display: inline-block;
                    padding: 12px 28px;
                    background-color: #0094f0;
                    color: #ffffff;
                    text-decoration: none;
                    font-size: 1rem;
                    font-weight: bold;
                    border-radius: 6px;
                "
            >
                Verify Email
            </a>
        </div>

        <p
            style="
                color: #af0404;
                font-size: 0.95rem;
                margin-bottom: 1.5rem;
            "
        >
            This verification link is valid for ${expireTime} minutes.
            After it expires, you'll need to request a new verification link.
        </p>

        <p style="font-size: 0.95rem; margin-bottom: 1.5rem;">
            If you didn't create this account, you can safely ignore this email.
        </p>

        <p style="font-size: 0.95rem; margin-bottom: 1.5rem;">
            If you have any questions or need assistance, please contact our
            support team.
        </p>

        <div
            style="
                border-top: 1px solid #e5e7eb;
                padding-top: 1.5rem;
            "
        >
            <p style="font-size: 1rem; margin-bottom: 0.5rem;">
                Best regards,
            </p>

            <p style="font-weight: bold; font-size: 1.05rem;">
                The HELLO Team
            </p>
        </div>
    </div>
</body>
</html>

    `;
};

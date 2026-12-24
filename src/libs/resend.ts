import { Resend } from "resend";
import { config } from "../config/env-config.ts";

const resend = new Resend(config.RESEND_API_KEY);

export const sendEmail = async (subject: string, html: string) => {
  return await resend.emails.send({
    from: "onboarding@resend.dev",
    to: "sanwanaung400042@gmail.com",
    subject: subject,
    html: html,
  });
};

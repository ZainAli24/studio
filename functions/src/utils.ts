import * as functions from "firebase-functions/v1";
import twilio from "twilio";
import sgMail from "@sendgrid/mail";

/**
 * Get config safely
 * @param {string} key The config key to get.
 * @return {string} The config value.
 */
export function getConfig(key: string): string {
  const config = functions.config();
  const keys = key.split(".");
  let value = config;

  for (const k of keys) {
    if (value[k] === undefined) {
      return "";
    }
    value = value[k];
  }

  return value as unknown as string;
}

/**
 * Send SMS via Twilio
 * @param {string} to The phone number to send the SMS to.
 * @param {string} message The message to send.
 * @return {Promise<void>} A promise that resolves when the SMS is sent.
 */
export async function sendSMS(to: string, message: string): Promise<void> {
  try {
    const client = twilio(
      getConfig("twilio.sid"),
      getConfig("twilio.token")
    );

    await client.messages.create({
      body: message,
      from: getConfig("twilio.phone"),
      to: to,
    });

    console.log(`SMS sent to ${to}`);
  } catch (error) {
    console.error("SMS send failed:", error);
  }
}

/**
 * Send Email via SendGrid
 * @param {string} to The email address to send the email to.
 * @param {string} subject The subject of the email.
 * @param {string} html The HTML body of the email.
 * @return {Promise<void>} A promise that resolves when the email is sent.
 */
export async function sendEmail(
  to: string,
  subject: string,
  html: string
): Promise<void> {
  try {
    sgMail.setApiKey(getConfig("sendgrid.key"));

    await sgMail.send({
      to: to,
      from: getConfig("sendgrid.from"),
      subject: subject,
      html: html,
    });

    console.log(`Email sent to ${to}`);
  } catch (error) {
    console.error("Email send failed:", error);
  }
}

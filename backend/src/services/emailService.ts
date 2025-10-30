import sgMail from '@sendgrid/mail';
import dotenv from 'dotenv';

dotenv.config();

sgMail.setApiKey(process.env.SENDGRID_API_KEY as string);

/**
 * Sends a confirmation email to the user.
 * @param to - The recipient's email address.
 * @param subject - The subject of the email.
 * @param text - The plain text content of the email.
 * @param html - The HTML content of the email.
 */
export const sendEmail = async (to: string, subject: string, text: string, html: string) => {
  const msg = {
    to,
    from: process.env.SENDGRID_FROM_EMAIL as string, // Your verified SendGrid sender email
    subject,
    text,
    html,
  };

  try {
    await sgMail.send(msg);
    console.log(`Confirmation email sent to ${to}`);
  } catch (error: any) {
    console.error(`Error sending email to ${to}:`, error.response?.body || error);
    throw new Error('Failed to send confirmation email.');
  }
};

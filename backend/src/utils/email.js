const nodemailer = require('nodemailer');

/**
 * Send an email using Nodemailer transporter configured via environment variables.
 * @param {Object} options - Options containing email configurations
 * @param {string} options.email - Recipient email address
 * @param {string} options.subject - Email subject
 * @param {string} options.message - Text fallback message
 * @param {string} [options.html] - HTML body
 */
const sendEmail = async (options) => {
  // Create transporter
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  // Define email options
  const mailOptions = {
    from: `Shopify MERN <${process.env.SMTP_FROM || 'noreply@shopify-mern.com'}>`,
    to: options.email,
    subject: options.subject,
    text: options.message,
    html: options.html,
  };

  // Send email
  await transporter.sendMail(mailOptions);
};

module.exports = sendEmail;

// Mock email service for development
const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
  // We use Ethereal Email (nodemailer-mock) to avoid needing real SMTP credentials
  // Ethereal is a fake SMTP service specifically for testing
  let testAccount = await nodemailer.createTestAccount();

  let transporter = nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    secure: false, // true for 465, false for other ports
    auth: {
      user: testAccount.user, // generated ethereal user
      pass: testAccount.pass, // generated ethereal password
    },
  });

  const message = {
    from: `${process.env.FROM_NAME || 'WorkFlow Pro'} <${process.env.FROM_EMAIL || 'noreply@workflowpro.com'}>`,
    to: options.email,
    subject: options.subject,
    text: options.message,
    html: options.html || `<p>${options.message}</p>`,
  };

  const info = await transporter.sendMail(message);

  console.log('✉️  Message sent: %s', info.messageId);
  console.log('🔗 Preview URL: %s', nodemailer.getTestMessageUrl(info));
};

module.exports = sendEmail;

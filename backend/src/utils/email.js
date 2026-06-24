const nodemailer = require("nodemailer");

const sendPasswordResetEmail = async (to, name, token, role="user") => {
  const base  = process.env.FRONTEND_URL || "http://localhost:5173";
  const path  = role==="seller" ? "/seller/reset-password" : "/reset-password";
  const link  = `${base}${path}?token=${token}&email=${encodeURIComponent(to)}`;

  if (process.env.NODE_ENV === "development") {
    console.log(`\n📧 [DEV] Password reset for ${to}:`);
    console.log(`   Link: ${link}\n`);
    return;
  }

  const t = nodemailer.createTransport({
    host: process.env.EMAIL_HOST, port: parseInt(process.env.EMAIL_PORT)||587,
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASSWORD },
  });
  await t.sendMail({
    from: process.env.EMAIL_FROM, to,
    subject: "Reset your NexMart password",
    html: `<p>Hi ${name},</p><p>Click to reset: <a href="${link}">${link}</a></p><p>Expires in 1 hour.</p>`,
  });
};

const sendOrderConfirmationEmail = async (to, name, order) => {
  if (process.env.NODE_ENV === "development") {
    console.log(`\n📧 [DEV] Order ${order.order_number} confirmed for ${to}\n`);
  }
};

module.exports = { sendPasswordResetEmail, sendOrderConfirmationEmail };

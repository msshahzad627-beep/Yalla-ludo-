const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const emailOtpStore = {};

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: 'officialludohina@gmail.com',
    pass: 'idxqarfibdozeosd'
  }
});

function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

app.post('/send-email-otp', async (req, res) => {
  const { email } = req.body;
  if (!email) return res.json({ success: false, message: 'Email dalo' });

  const otp = generateOTP();
  emailOtpStore[email] = { otp, expiry: Date.now() + 5 * 60 * 1000 };

  try {
    await transporter.sendMail({
      from: '"Hina Ludo 🎲" <officialludohina@gmail.com>',
      to: email,
      subject: 'Hina Ludo - Verification Code',
      html: `
        <div style="font-family:Arial;max-width:400px;margin:auto;background:#1a5c38;padding:30px;border-radius:20px;text-align:center;">
          <h1 style="color:#ffe800;">🎲 Hina Ludo</h1>
          <p style="color:white;font-size:16px;">Tumhara verification code:</p>
          <h2 style="background:#fff;padding:15px 30px;border-radius:10px;color:#1a5c38;font-size:36px;letter-spacing:8px;">${otp}</h2>
          <p style="color:rgba(255,255,255,0.7);font-size:13px;">⏳ 5 minute mein expire hoga<br>🔒 Kisi ko share mat karo</p>
        </div>
      `
    });
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.json({ success: false, message: 'Email send nahi hua' });
  }
});

app.post('/verify-email-otp', (req, res) => {
  const { email, otp } = req.body;
  const record = emailOtpStore[email];

  if (!record) return res.json({ success: false, message: 'Pehle OTP mangao' });
  if (Date.now() > record.expiry) return res.json({ success: false, message: 'OTP expire ho gaya' });
  if (record.otp !== otp) return res.json({ success: false, message: 'Wrong OTP' });

  delete emailOtpStore[email];
  res.json({ success: true });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server chal raha hai port ${PORT} pe`));

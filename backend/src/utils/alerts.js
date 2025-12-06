const nodemailer = require('nodemailer');
const twilio = require('twilio');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

const twilioClient = null; // twilio(process.env.TWILIO_SID, process.env.TWILIO_AUTH_TOKEN);

const sendEmailAlert = async (to, subject, text) => {
  try {
    console.log(`📧 EMAIL ALERT to ${to}:`);
    console.log(`Subject: ${subject}`);
    console.log(`Message: ${text}`);
    console.log('---');
    // Uncomment below for real email sending
    // await transporter.sendMail({
    //   from: process.env.EMAIL_USER,
    //   to,
    //   subject,
    //   text
    // });
    // console.log('Email sent');
  } catch (error) {
    console.error('Email send failed:', error);
  }
};

const sendSMSAlert = async (to, message) => {
  console.log(`📱 SMS ALERT to ${to}:`);
  console.log(`Message: ${message}`);
  console.log('---');
  // Uncomment below for real SMS sending
  // try {
  //   await twilioClient.messages.create({
  //     body: message,
  //     from: process.env.TWILIO_PHONE_NUMBER,
  //     to
  //   });
  //   console.log('SMS sent');
  // } catch (error) {
  //   console.error('SMS send failed:', error);
  // }
};

const sendAlert = async (tankName, location, percentage, status, timestamp, flow_rate_lpm = 0) => {
  let subject, message;

  if (status === 'high_flow') {
    subject = `High Flow Alert: ${tankName}`;
    message = `Tank: ${tankName}\nLocation: ${location}\nALERT: High flow rate detected!\nFlow Rate: ${flow_rate_lpm} LPM\nOil Level: ${percentage}%\nTime: ${timestamp}`;
  } else if (status === 'low_flow') {
    subject = `Low Flow Alert: ${tankName}`;
    message = `Tank: ${tankName}\nLocation: ${location}\nALERT: Low flow rate detected!\nFlow Rate: ${flow_rate_lpm} LPM\nOil Level: ${percentage}%\nTime: ${timestamp}`;
  } else {
    subject = `Oil Level Alert: ${tankName}`;
    message = `Tank: ${tankName}\nLocation: ${location}\nPercentage: ${percentage}%\nStatus: ${status}\nFlow Rate: ${flow_rate_lpm} LPM\nTime: ${timestamp}`;
  }

  // Send to configured emails and phones
  const emails = process.env.ALERT_EMAILS ? process.env.ALERT_EMAILS.split(',') : [];
  const phones = process.env.ALERT_PHONES ? process.env.ALERT_PHONES.split(',') : [];

  emails.forEach(email => sendEmailAlert(email, subject, message));
  phones.forEach(phone => sendSMSAlert(phone, message));
};

module.exports = { sendAlert };
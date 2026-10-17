import "dotenv/config";
import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: process.env.SMTP_SECURE === "true",

    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD
    }
});

try {
    await transporter.verify();

    console.log("==========================================");
    console.log("SMTP CONNECTION SUCCESSFUL");
    console.log("==========================================");

    const info = await transporter.sendMail({
        from: process.env.SMTP_FROM,
        to: process.env.SMTP_USER,
        subject: "Smart Mzuni SMTP Test",
        text: "This is a test email from the Smart Mzuni backend.",
        html: `
            <h2>Smart Mzuni SMTP Test</h2>
            <p>
                If you can see this email, the Smart Mzuni
                email service is working correctly.
            </p>
        `
    });

    console.log("Email sent successfully.");
    console.log("Message ID:", info.messageId);
    console.log("Preview URL:", nodemailer.getTestMessageUrl(info));

} catch (error) {
    console.error("==========================================");
    console.error("SMTP TEST FAILED");
    console.error("==========================================");
    console.error(error.message);
}
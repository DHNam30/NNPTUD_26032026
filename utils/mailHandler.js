const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    host: "sandbox.smtp.mailtrap.io",
    port: 2525,
    secure: false, // Use true for port 465, false for port 587
    auth: {
        user: "051f441005dae1", // Replace with actual user from Mailtrap
        pass: "ce94abb9fe0ac3", // Replace with actual pass from Mailtrap
    },
});

module.exports = {
    sendMail: async function (to, url) {
        const info = await transporter.sendMail({
            from: 'admin@myapp.com',
            to: to,
            subject: "Reset Password URL",
            text: "Click vào đây để đổi mật khẩu: " + url,
            html: "Click vào <a href=\"" + url + "\">đây</a> để đổi mật khẩu",
        });

        console.log("Message sent:", info.messageId);
    },
    sendNewUserPassword: async function (to, username, password) {
        const info = await transporter.sendMail({
            from: 'admin@myapp.com',
            to: to,
            subject: "Welcome to My App - Your New Account",
            text: `Chào ${username}, tài khoản của bạn đã được tạo thành công.\nUsername: ${username}\nPassword: ${password}`,
            html: `
                <h3>Chào ${username},</h3>
                <p>Tài khoản của bạn đã được tạo thành công trên hệ thống của chúng tôi.</p>
                <p><strong>Username:</strong> ${username}</p>
                <p><strong>Password:</strong> <span style="color: red;">${password}</span></p>
                <p>Vui lòng đăng nhập và đổi mật khẩu sớm nhất có thể.</p>
            `,
        });

        console.log(`Email sent to ${to} for user ${username}:`, info.messageId);
        return info;
    }
}

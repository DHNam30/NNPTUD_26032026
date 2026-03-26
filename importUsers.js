const mongoose = require('mongoose');
const ExcelJS = require('exceljs');
const crypto = require('crypto');
const userModel = require('./schemas/users');
const roleModel = require('./schemas/roles');
const mailHandler = require('./utils/mailHandler');

// Kết nối database
const dbURI = 'mongodb://localhost:27017/NNPTUD-C5';
mongoose.connect(dbURI)
    .then(() => console.log('Đã kết nối MongoDB'))
    .catch(err => console.error('Lỗi kết nối MongoDB:', err));

// Hàm tạo mật khẩu ngẫu nhiên 16 ký tự
function generateRandomPassword(length = 16) {
    return crypto.randomBytes(Math.ceil(length / 2))
        .toString('hex') // convert to hexadecimal format
        .slice(0, length); // return required number of characters
}

async function importUsersFromExcel(filePath) {
    try {
        // Tìm role 'user'
        let userRole = await roleModel.findOne({ name: 'user' });
        if (!userRole) {
            console.log('Không tìm thấy role "user", đang tạo mới...');
            userRole = await roleModel.create({ name: 'user', description: 'Standard user role' });
        }

        const workbook = new ExcelJS.Workbook();
        await workbook.xlsx.readFile(filePath);
        const worksheet = workbook.getWorksheet(1); // Lấy sheet đầu tiên

        const usersToImport = [];

        worksheet.eachRow((row, rowNumber) => {
            // Bỏ qua dòng tiêu đề (dòng 1)
            if (rowNumber === 1) return;

            const username = row.getCell(1).value;
            const email = row.getCell(2).value;

            if (username && email) {
                // Kiểm tra xem email có phải là object từ ExcelJS (đôi khi là link)
                const finalEmail = typeof email === 'object' ? email.text : email;
                const finalUsername = typeof username === 'object' ? username.text : username;

                usersToImport.push({
                    username: finalUsername.toString().trim(),
                    email: finalEmail.toString().trim()
                });
            }
        });

        console.log(`Tìm thấy ${usersToImport.length} người dùng để import.`);

        for (const user of usersToImport) {
            try {
                const existingUser = await userModel.findOne({ 
                    $or: [{ username: user.username }, { email: user.email }] 
                });

                const randomPassword = generateRandomPassword(16);

                if (existingUser) {
                    console.log(`Người dùng ${user.username} đã tồn tại. Cập nhật và gửi lại email.`);
                    existingUser.password = randomPassword; // Hook pre-save sẽ hash mật khẩu
                    await existingUser.save();
                    await mailHandler.sendNewUserPassword(existingUser.email, existingUser.username, randomPassword);
                } else {
                    const newUser = new userModel({
                        username: user.username,
                        password: randomPassword, // Schema pre-save sẽ hash password này
                        email: user.email,
                        role: userRole._id,
                        status: true // Mặc định kích hoạt
                    });
    
                    await newUser.save();
                    console.log(`Đã tạo user: ${user.username}`);
    
                    // Gửi email password cho user
                    await mailHandler.sendNewUserPassword(user.email, user.username, randomPassword);
                }
                
            } catch (err) {
                console.error(`Lỗi khi xử lý user ${user.username}:`, err.message);
            }
        }

        console.log('Quá trình import hoàn tất.');
    } catch (error) {
        console.error('Lỗi trong quá trình import:', error);
    } finally {
        mongoose.connection.close();
    }
}

// Chạy script với file user.xlsx
const path = require('path');
const filePath = path.join(__dirname, 'user.xlsx');
importUsersFromExcel(filePath);

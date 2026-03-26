const ExcelJS = require('exceljs');
const path = require('path');

async function createFullExcel() {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Users');

    worksheet.columns = [
        { header: 'username', key: 'username', width: 20 },
        { header: 'email', key: 'email', width: 30 }
    ];

    const users = [];
    for (let i = 1; i <= 100; i++) {
        const userNumber = i.toString().padStart(2, '0');
        users.push({
            username: `user${userNumber}`,
            email: `user${userNumber}@haha.com`
        });
    }

    worksheet.addRows(users);

    const filePath = path.join(__dirname, 'user.xlsx');
    await workbook.xlsx.writeFile(filePath);
    console.log(`Đã tạo file user.xlsx với 100 người dùng tại: ${filePath}`);
}

createFullExcel();

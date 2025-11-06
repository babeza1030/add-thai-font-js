const fs = require("fs");

// อ่านไฟล์ฟอนต์
const fontFile = "THSarabunNew.ttf";
const fontData = fs.readFileSync(fontFile);

// แปลงเป็น Base64
const base64String = fontData.toString("base64");

// สร้างไฟล์ JS
const output = `
// THSarabunNew Font for jsPDF
(function (jsPDFAPI) {
  const font = '${base64String}';
  
  jsPDFAPI.addFileToVFS('THSarabunNew.ttf', font);
  jsPDFAPI.addFont('THSarabunNew.ttf', 'THSarabunNew', 'normal');
  jsPDFAPI.addFont('THSarabunNew.ttf', 'THSarabunNew', 'bold');
})(jsPDF.API);
`;

fs.writeFileSync("THSarabunNew-font.js", output);
console.log("✅ แปลงฟอนต์สำเร็จ! ไฟล์: THSarabunNew-font.js");

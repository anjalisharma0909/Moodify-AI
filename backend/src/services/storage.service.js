require("dotenv").config();
const ImageKit = require("@imagekit/nodejs");

const client = new ImageKit({
    privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
});

async function uploadFile(arg1, arg2, arg3) {
    let buffer, fileName, folder;

    if (Buffer.isBuffer(arg1) || typeof arg1 === "string") {
        buffer = arg1;
        fileName = arg2 || `file_${Date.now()}`;
        folder = arg3 || "";
    } else if (arg1 && typeof arg1 === "object") {
        buffer = arg1.buffer || arg1.file;
        fileName = arg1.fileName || arg1.filename || `file_${Date.now()}`;
        folder = arg1.folder || "";
    }

    if (!buffer) {
        throw new Error("No file buffer provided to uploadFile");
    }

    const file = await client.files.upload({
        file: await ImageKit.toFile(buffer, fileName),
        fileName: fileName,
        folder: folder
    });

    return file;
}

module.exports = { uploadFile };

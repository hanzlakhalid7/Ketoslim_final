import multer from 'multer';

// Use memory storage for simplicity (change to diskStorage if you want files persisted)
const storage = multer.memoryStorage();

const upload = multer({ storage });

export default upload;

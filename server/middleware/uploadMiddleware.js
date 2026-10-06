import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create uploads directory
const uploadsDir = path.join(__dirname, '../../uploads');

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },

  filename: (req, file, cb) => {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000000);

    const ext = path.extname(file.originalname).toLowerCase();
    const name = path
      .basename(file.originalname, ext)
      .replace(/[^a-zA-Z0-9-_]/g, '-');

    cb(null, `${timestamp}-${random}-${name}${ext}`);
  }
});

// Allowed MIME types
const allowedMimes = [
  // Images
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',

  // Documents
  'application/pdf',

  // Text
  'text/plain',
  'text/markdown',
  'text/css',
  'text/html',
  'text/yaml',

  // JavaScript / TypeScript
  'application/javascript',
  'text/javascript',
  'text/jsx',
  'application/x-javascript',

  // Data
  'application/json',
  'application/xml',
  'text/xml',

  // YAML
  'application/x-yaml',

  // Archives
  'application/zip',
  'application/x-tar',

  // Generic binary
  'application/octet-stream'
];

// Allowed extensions
const allowedExtensions = [
  '.png',
  '.jpg',
  '.jpeg',
  '.gif',
  '.webp',

  '.pdf',

  '.txt',
  '.md',

  '.js',
  '.jsx',
  '.ts',
  '.tsx',

  '.py',

  '.json',

  '.css',
  '.html',

  '.xml',

  '.yaml',
  '.yml',

  '.csv',

  '.zip',
  '.tar'
];

// File filter
const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();

  const mimeAllowed = allowedMimes.includes(file.mimetype);
  const extensionAllowed = allowedExtensions.includes(ext);

  if (mimeAllowed || extensionAllowed) {
    return cb(null, true);
  }

  return cb(
    new Error(
      `File type not allowed: ${file.originalname} (${file.mimetype})`
    ),
    false
  );
};

// Multer instance
const upload = multer({
  storage,

  fileFilter,

  limits: {
    fileSize: 10 * 1024 * 1024
  }
});

export default upload;

# Cloudinary Integration Guide

CollabSphere में file upload functionality implement करने के लिए यह guide follow करें।

## 📋 चरण-दर-चरण Implementation

### 1️⃣ Cloudinary Account Setup

1. **Cloudinary website पर जाएं**: [https://cloudinary.com/users/register/free](https://cloudinary.com/users/register/free)
2. **Free account बनाएं** और verify करें
3. **Dashboard में login करें**
4. अपना **Cloud Name, API Key, और API Secret कॉपी करें**

```
Dashboard > Settings > API Keys में मिलेगा
```

### 2️⃣ Environment Variables Setup

`.env` file में Cloudinary credentials add करें:

```env
# Cloudinary Configuration
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# अन्य config
MONGO_URI=mongodb://127.0.0.1:27017/collabsphere
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
JWT_SECRET=your_jwt_secret
GOOGLE_GEMINI_API_KEY=your_gemini_key
```

### 3️⃣ Backend Installation

```bash
# अगर पहले से नहीं है तो install करें
cd server
npm install cloudinary multer dotenv

# Server start करें
npm run dev
```

### 4️⃣ Files Structure

आपके project में ये files हैं:

```
server/
├── config/
│   └── cloudinary.js          # ✅ Cloudinary config
├── middleware/
│   ├── uploadMiddleware.js     # ✅ Multer config (नया)
│   └── projectAuthMiddleware.js
├── controllers/
│   └── filesController.js      # ✅ Upload logic
├── routes/
│   └── fileRoutes.js           # ✅ File routes (नया)
└── server.js                   # ✅ Updated with routes
```

### 5️⃣ API Endpoints

```javascript
// File Upload
POST /api/files/:projectId/upload
Body: FormData with 'file' field
Headers: Authorization: Bearer <token>

// List Files
GET /api/files/:projectId/files
Headers: Authorization: Bearer <token>

// Get File Details
GET /api/files/:projectId/files/:fileId
Headers: Authorization: Bearer <token>

// Delete File
DELETE /api/files/:projectId/files/:fileId
Headers: Authorization: Bearer <token>

// Download File
GET /api/files/:projectId/files/:fileId/download
Headers: Authorization: Bearer <token>
```

### 6️⃣ Client-Side Usage Example

```javascript
import fileService from '@/services/fileService';

// File upload करना
async function uploadFile(projectId, file) {
  try {
    const response = await fileService.uploadFile(projectId, file);
    console.log('File uploaded:', response);
    return response;
  } catch (error) {
    console.error('Upload failed:', error.message);
  }
}

// Files list प्राप्त करना
async function getProjectFiles(projectId) {
  try {
    const files = await fileService.getFiles(projectId);
    console.log('Project files:', files);
    return files;
  } catch (error) {
    console.error('Failed to fetch files:', error);
  }
}

// File delete करना
async function deleteProjectFile(projectId, fileId) {
  try {
    await fileService.deleteFile(projectId, fileId);
    console.log('File deleted successfully');
  } catch (error) {
    console.error('Delete failed:', error);
  }
}

// Download link प्राप्त करना
function getDownloadLink(projectId, fileId) {
  const url = fileService.getDownloadUrl(projectId, fileId);
  return url; // /api/files/:projectId/files/:fileId/download
}
```

### 7️⃣ React Component Example

```jsx
import { useState } from 'react';
import fileService from '@/services/fileService';

export default function FileUpload({ projectId }) {
  const [uploading, setUploading] = useState(false);
  const [files, setFiles] = useState([]);

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    try {
      const uploadedFile = await fileService.uploadFile(projectId, file);
      setFiles([...files, uploadedFile]);
      console.log('✅ File uploaded:', uploadedFile);
    } catch (error) {
      console.error('❌ Upload failed:', error);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (fileId) => {
    try {
      await fileService.deleteFile(projectId, fileId);
      setFiles(files.filter(f => f._id !== fileId));
      console.log('✅ File deleted');
    } catch (error) {
      console.error('❌ Delete failed:', error);
    }
  };

  return (
    <div>
      <input 
        type="file" 
        onChange={handleFileChange}
        disabled={uploading}
      />
      {uploading && <p>Uploading...</p>}
      
      <ul>
        {files.map(file => (
          <li key={file._id}>
            <span>{file.originalName}</span>
            <a href={fileService.getDownloadUrl(projectId, file._id)}>
              Download
            </a>
            <button onClick={() => handleDelete(file._id)}>
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
```

## 🔧 Features

✅ **File Upload** - FormData के साथ automatic upload  
✅ **Cloudinary Storage** - Files cloud में store होती हैं  
✅ **Local Fallback** - अगर Cloudinary configured न हो तो local storage  
✅ **File Validation** - MIME types और file size check  
✅ **Access Control** - Project members only  
✅ **Auto Cleanup** - Delete होने पर Cloudinary से हटाता है  
✅ **Progress Tracking** - Upload progress monitor कर सकते हैं  

## 📊 File Schema

MongoDB में ऐसे store होता है:

```javascript
{
  _id: ObjectId,
  project: ObjectId,
  uploadedBy: ObjectId,
  originalName: 'document.pdf',
  fileName: '1697234567-123456-document.pdf',
  filePath: 'https://res.cloudinary.com/...',
  mimeType: 'application/pdf',
  size: 2048576,
  cloudinaryPublicId: 'collabsphere/1697234567-123456-document',
  resourceType: 'raw',
  createdAt: Date,
  updatedAt: Date
}
```

## 🐛 Troubleshooting

| समस्या | समाधान |
|--------|--------|
| `CLOUDINARY_CLOUD_NAME missing` | `.env` में credentials add करें |
| `File type not allowed` | `uploadMiddleware.js` में allowed types add करें |
| `File size exceeds limit` | File को छोटा करें या limit बढ़ाएं |
| `Cannot find module 'cloudinary'` | `npm install cloudinary` run करें |
| `Upload succeeds but file not showing` | Mongosh में file record check करें |

## 🔒 Security

- ✅ JWT token आवश्यक है
- ✅ Project members ही upload कर सकते हैं  
- ✅ File types validate हैं
- ✅ 10MB से बड़ी files reject होती हैं
- ✅ Cloudinary secure URL से serve होता है

## 📝 Next Steps
1. `.env` में credentials भरें
2. `npm run dev` से server start करें
3. React component बनाएं
4. Test करें कि upload काम कर रहा है
5. Production के लिए .env भी secure करें
---
**Happy Uploading! 🚀**

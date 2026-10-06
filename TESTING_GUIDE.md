# 🧪 Cloudinary Setup Testing Checklist

## ✅ Step 1: Environment Variables Check

### Windows/Mac/Linux Terminal में यह command run करें:

```bash
# Linux/Mac
cd /home/ng/Desktop/phase_08_project
echo $CLOUDINARY_CLOUD_NAME

# Windows (PowerShell)
$env:CLOUDINARY_CLOUD_NAME
```

**Expected Output**: आपका Cloudinary cloud name (अगर .env loaded हो)

---

## ✅ Step 2: .env File Verification

```bash
# .env file की location check करें
ls -la /home/ng/Desktop/phase_08_project/.env

# Content देखें
cat /home/ng/Desktop/phase_08_project/.env
```

**आपको ये दिखना चाहिए:**
```
CLOUDINARY_CLOUD_NAME=your_actual_cloud_name
CLOUDINARY_API_KEY=your_actual_api_key
CLOUDINARY_API_SECRET=your_actual_api_secret
```

---

## ✅ Step 3: Cloudinary Configuration Test

```bash
cd /home/ng/Desktop/phase_08_project
node server/tests/testCloudinary.js
```

**Output Analysis:**
- ✅ सभी variables SET हों = **हरा रंग** (ठीक है)
- ❌ कोई variable MISSING है = **लाल रंग** (fix करो)
- ✅ Connection successful = **Cloudinary account ठीक है**
- ❌ Connection failed = **Credentials गलत हैं**

---

## ✅ Step 4: Server Startup Test

```bash
cd /home/ng/Desktop/phase_08_project/server
npm install  # अगर dependencies पहले install न हों

npm run dev  # Server start करो
```

**Expected Output:**
```
[MongoDB] Connected successfully: 127.0.0.1:27017/collabsphere
[CollabSphere API] Server listening on port 5000 in development mode
```

---

## ✅ Step 5: API Upload Test (Postman/curl में)

### Method 1: Postman में

1. **New Request बनाएं**
2. **Method**: POST
3. **URL**: `http://localhost:5000/api/files/:projectId/upload`
   - `:projectId` को अपना actual project ID से replace करें

4. **Headers**:
   ```
   Authorization: Bearer <your_jwt_token>
   ```

5. **Body → form-data**:
   - Key: `file`
   - Value: कोई file select करें (image/pdf/text)

6. **Send करें**

### Method 2: curl में

```bash
# Linux/Mac में
curl -X POST \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F "file=@/path/to/file.pdf" \
  http://localhost:5000/api/files/YOUR_PROJECT_ID/upload

# Windows (PowerShell)
$token = "YOUR_JWT_TOKEN"
$projectId = "YOUR_PROJECT_ID"
$file = "C:\path\to\file.pdf"

curl.exe -X POST `
  -H "Authorization: Bearer $token" `
  -F "file=@$file" `
  "http://localhost:5000/api/files/$projectId/upload"
```

**Expected Success Response:**
```json
{
  "success": true,
  "message": "File uploaded successfully",
  "data": {
    "file": {
      "_id": "...",
      "originalName": "file.pdf",
      "filePath": "https://res.cloudinary.com/...",
      "cloudinaryPublicId": "collabsphere/...",
      "size": 2048576,
      "createdAt": "2026-10-05T..."
    }
  }
}
```

---

## ✅ Step 6: File Listing Test

```bash
curl -X GET \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  http://localhost:5000/api/files/YOUR_PROJECT_ID/files
```

**Expected Response:**
```json
{
  "success": true,
  "count": 1,
  "data": {
    "files": [
      {
        "_id": "...",
        "originalName": "file.pdf",
        "filePath": "https://res.cloudinary.com/...",
        "uploadedBy": { "name": "...", "email": "..." },
        "createdAt": "2026-10-05T..."
      }
    ]
  }
}
```

---

## ✅ Step 7: Database Check

```bash
# MongoDB shell में check करें
mongosh

# Enter करने के बाद:
use collabsphere
db.files.find().pretty()
```

**आपको ये दिखना चाहिए:**
- File records MongoDB में store होने चाहिए
- `filePath` Cloudinary URL होना चाहिए
- `cloudinaryPublicId` होना चाहिए

---

## ❌ Common Issues & Fixes

| समस्या | समाधान |
|--------|--------|
| `.env` file नहीं मिल रहा | `ls -la` से check करो, `/home/ng/Desktop/phase_08_project/` में होना चाहिए |
| `CLOUDINARY_CLOUD_NAME: MISSING` | .env में credentials add करो (`https://cloudinary.com/console` से copy करो) |
| `Cannot find module 'cloudinary'` | `npm install cloudinary` करो project में |
| `POST /api/files/{id}/upload` 404 | Server restart करो (`npm run dev` दिबारा चलाओ) |
| Upload success पर file नहीं दिख रही | MongoDB में check करो: `db.files.find()` |
| Cloudinary connection failed | Credentials गलत हैं, फिर से copy करो और .env update करो |

---

## 📊 Complete Test Workflow

```
1. Terminal में जाओ
   ↓
2. cd /home/ng/Desktop/phase_08_project
   ↓
3. Check .env file exists
   ↓
4. npm run dev (server.js directory से)
   ↓
5. New terminal खोलो
   ↓
6. curl/Postman से upload test करो
   ↓
7. Success response check करो
   ↓
8. MongoDB में file record check करो
   ↓
9. ✅ Cloudinary fully working!
```

---

## 🎯 Final Status Check Script

```bash
#!/bin/bash
echo "🧪 Running Complete Cloudinary Setup Test..."
echo ""

# Step 1: .env file check
echo "1. Checking .env file..."
if [ -f "/home/ng/Desktop/phase_08_project/.env" ]; then
    echo "   ✅ .env file exists"
else
    echo "   ❌ .env file NOT FOUND"
fi

# Step 2: node modules check
echo "2. Checking dependencies..."
if [ -d "/home/ng/Desktop/phase_08_project/server/node_modules/cloudinary" ]; then
    echo "   ✅ Cloudinary package installed"
else
    echo "   ❌ Cloudinary package NOT installed"
fi

# Step 3: Run test
echo "3. Running Cloudinary config test..."
cd /home/ng/Desktop/phase_08_project
node server/tests/testCloudinary.js

echo ""
echo "🎯 Testing complete!"
```

---

**अगले Step:**
1. अपने actual **Cloudinary credentials** प्राप्त करो
2. `.env` file में डालो
3. Server start करो
4. Upload test करो
5. Success! ✅


📊 FILE UPLOAD FLOW - COMPLETE JOURNEY
═══════════════════════════════════════════════════════════════════════════════

👤 USER FRONTEND (React Component)
  ↓
  └─ करता है: File select करता है और upload button click करता है
  └─ जाता है: fileService.uploadFile() को call करता है


📁 STEP 1: CLIENT SIDE - fileService.js
═══════════════════════════════════════════════════════════════════════════════
File: client/src/services/fileService.js

┌─ uploadFile(projectId, file)
│
├─ FormData बनाता है
│  └─ file को add करता है
│
├─ JWT Token प्राप्त करता है
│  └─ localStorage से या context से
│
└─ Fetch API call करता है:
   
   POST /api/files/:projectId/upload
   Headers: {
     Authorization: "Bearer <JWT_TOKEN>"
   }
   Body: FormData { file: <FILE_OBJECT> }

   ↓ REQUEST भेजता है SERVER को


🛤️ STEP 2: BACKEND ROUTE - fileRoutes.js
═══════════════════════════════════════════════════════════════════════════════
File: server/routes/fileRoutes.js

Request पहुंचता है: POST /api/files/:projectId/upload

┌─────────────────────────────────────────────────────────────┐
│ router.post('/:projectId/upload', ... , uploadProjectFile)  │
│                                                              │
│ यहाँ request अलग अलग middlewares से गुजरता है:           │
└─────────────────────────────────────────────────────────────┘

   ↓

⚡ STEP 3: MIDDLEWARE 1 - protect (authMiddleware.js)
═══════════════════════════════════════════════════════════════════════════════

┌─ JWT Token verify करता है
│  ├─ Authorization header से token निकालता है
│  ├─ Secret key से verify करता है
│  └─ अगर valid है तो req.user में user data डालता है
│
└─ अगर invalid है तो:
   └─ 401 Unauthorized error भेजता है

✅ अगर valid है तो NEXT middleware को जाता है

   ↓

⚡ STEP 4: MIDDLEWARE 2 - Parameter Handler
═══════════════════════════════════════════════════════════════════════════════

┌─ req.params.projectId को req.params.id में copy करता है
│  (ताकि checkProjectAccess middleware को मिल जाए)
│
└─ NEXT middleware को भेजता है

   ↓

⚡ STEP 5: MIDDLEWARE 3 - checkProjectAccess (projectAuthMiddleware.js)
═══════════════════════════════════════════════════════════════════════════════

┌─ projectId से database में project खोजता है
│
├─ Check करता है कि user है:
│  ├─ Project OWNER? OR
│  └─ Project MEMBER?
│
└─ अगर कोई नहीं है तो:
   └─ 403 Forbidden भेजता है

✅ अगर member है तो:
   └─ req.project में project data डालता है
   └─ NEXT middleware को भेजता है

   ↓

⚡ STEP 6: MIDDLEWARE 4 - upload.single('file') (uploadMiddleware.js - Multer)
═══════════════════════════════════════════════════════════════════════════════
File: server/middleware/uploadMiddleware.js

┌─ FormData से "file" field निकालता है
│
├─ FILE VALIDATION करता है:
│  ├─ MIME Type check करता है (image/pdf/text आदि)
│  ├─ File extension check करता है
│  └─ File size check करता है (max 10MB)
│
├─ अगर validation FAIL हो तो:
│  └─ Error भेजता है
│
└─ अगर validation PASS हो तो:
   ├─ /uploads folder में file save करता है
   ├─ Filename generate करता है:
   │  └─ FORMAT: [timestamp]-[random]-[originalname]
   │  └─ Example: 1728131456-789456-document.pdf
   │
   ├─ req.file में file info डालता है:
   │  ├─ file.path: /home/ng/Desktop/phase_08_project/uploads/...
   │  ├─ file.filename: 1728131456-789456-document.pdf
   │  ├─ file.originalname: document.pdf
   │  ├─ file.mimetype: application/pdf
   │  └─ file.size: 2048576 bytes
   │
   └─ NEXT middleware (controller) को भेजता है

   ↓

🎯 STEP 7: CONTROLLER - uploadProjectFile (filesController.js)
═══════════════════════════════════════════════════════════════════════════════
File: server/controllers/filesController.js

यहाँ सब कुछ store होता है!

┌─────────────────────────────────────────────────────────────┐
│ UPLOAD PROJECT FILE CONTROLLER                               │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│ export const uploadProjectFile = async (req, res, next)     │
│                                                              │
└─────────────────────────────────────────────────────────────┘

Step 7.1: Validation
┌─ ensureValidUpload(file) function call करता है
│  ├─ Check: File है या नहीं?
│  ├─ Check: MIME type valid है?
│  ├─ Check: File extension valid है?
│  └─ Check: File size valid है?

Step 7.2: Cloudinary Upload
┌─ uploadToCloudinary(file) function call करता है
│
├─ Safe filename बनाता है (spaces को dash से replace करता है)
│  └─ Example: "My Document.pdf" → "My-Document.pdf"
│
├─ Public ID बनाता है:
│  └─ FORMAT: [timestamp]-[safename]
│  └─ Example: 1728131456-My-Document
│
├─ Cloudinary को upload करता है:
│  ├─ Method: cloudinary.uploader.upload()
│  ├─ Folder: 'collabsphere'
│  ├─ Resource Type: 'auto' (file type detect करता है)
│  │
│  └─ Response मिलता है:
│     ├─ secure_url: https://res.cloudinary.com/w5eyip68/...
│     ├─ public_id: collabsphere/1728131456-My-Document
│     └─ resource_type: raw/image/video
│
└─ Local file को delete करता है (disk से हटाता है)
   └─ fs.unlinkSync(file.path)

Step 7.3: Database में Record Create करना
┌─ FileModel.create() से MongoDB में record बनाता है
│
├─ Database में ये fields store करता है:
│  {
│    _id: ObjectId,
│    project: "project_id",
│    uploadedBy: "user_id",
│    originalName: "document.pdf",
│    fileName: "1728131456-789456-document.pdf",
│    filePath: "https://res.cloudinary.com/w5eyip68/...",
│    mimeType: "application/pdf",
│    size: 2048576,
│    cloudinaryPublicId: "collabsphere/1728131456-My-Document",
│    resourceType: "raw",
│    createdAt: "2026-10-05T12:30:00Z",
│    updatedAt: "2026-10-05T12:30:00Z"
│  }
│
└─ Database वापस object return करता है

Step 7.4: Activity Log करना
┌─ Activity.log() function call करता है
│  ├─ Project ID
│  ├─ User ID
│  ├─ Action: "FILE_UPLOADED"
│  └─ Metadata: { fileName, size }
│
└─ Activity database में save होता है (tracking के लिए)

Step 7.5: Response भेजना
└─ Frontend को JSON response भेजता है:
   {
     success: true,
     message: "File uploaded successfully",
     data: {
       file: {
         _id: "...",
         originalName: "document.pdf",
         filePath: "https://res.cloudinary.com/...",
         size: 2048576,
         createdAt: "2026-10-05T12:30:00Z"
       }
     }
   }

   ↓

📱 STEP 8: FRONTEND - Response Handle करना
═══════════════════════════════════════════════════════════════════════════════

fileService में response आता है:

┌─ res.ok check करता है
│  ├─ अगर ok है तो:
│  │  └─ data.data.file को return करता है
│  │
│  └─ अगर error है तो:
│     └─ Error throw करता है

फिर React Component में:

├─ Success callback trigger होता है
│  ├─ State update होता है (file list में नई file add होती है)
│  ├─ Toast/Alert show होता है
│  └─ UI update होता है
│
└─ अगर error है तो:
   ├─ Error callback trigger होता है
   ├─ Error message show होता है
   └─ User को inform किया जाता है

   ↓

💾 STEP 9: DATA STORAGE LOCATIONS
═══════════════════════════════════════════════════════════════════════════════

File अब 3 जगहों पर store है:

1️⃣ CLOUDINARY (Cloud Storage)
   └─ URL: https://res.cloudinary.com/w5eyip68/image/upload/v1728.../collabsphere/...
   └─ Folder: collabsphere/
   └─ Type: CDN (fast delivery)
   └─ Benefit: Global distribution, bandwidth efficient

2️⃣ MONGODB (Database)
   └─ Collection: files
   └─ Contains: Metadata और file का URL
   └─ Benefit: Quick search, filtering, sorting
   └─ Database: Phase_08 (Atlas)

3️⃣ LOCAL DISK (Multer Temporary) - DELETED/NOT STORED
   └─ प्रयोजन: Cloudinary को upload करने के लिए
   └─ Fate: Upload के बाद delete हो जाता है
   └─ क्यों?: Cloud पर है तो local में रखने की जरूरत नहीं

════════════════════════════════════════════════════════════════════════════════

📊 COMPLETE FILE JOURNEY DIAGRAM:
════════════════════════════════════════════════════════════════════════════════

┌─────────────┐
│  USER FILE  │  (Document.pdf)
└──────┬──────┘
       │
       │ User selects file
       ↓
┌─────────────────────────────────────┐
│  REACT COMPONENT                    │  (client/src/components/FileUpload.jsx)
│  - Shows file input                 │
│  - Handles file selection           │
└──────┬──────────────────────────────┘
       │
       │ calls fileService.uploadFile(projectId, file)
       ↓
┌─────────────────────────────────────┐
│  fileService.js                     │  (client/src/services/)
│  - Creates FormData                 │
│  - Gets JWT Token                   │
│  - Makes fetch request              │
└──────┬──────────────────────────────┘
       │
       │ POST /api/files/:projectId/upload
       │ + Authorization Header (JWT)
       ↓
┌─────────────────────────────────────┐
│  BACKEND: fileRoutes.js             │  (server/routes/)
│  - Route definition                 │
│  - Middleware chain                 │
└──────┬──────────────────────────────┘
       │
       ├──→ protect (authMiddleware.js)
       │    ├─ JWT verify
       │    └─ req.user = logged in user
       │
       ├──→ Parameter Handler
       │    └─ req.params.id = projectId
       │
       ├──→ checkProjectAccess (projectAuthMiddleware.js)
       │    ├─ Fetch project from DB
       │    ├─ Check membership
       │    └─ req.project = project data
       │
       ├──→ upload.single('file') (uploadMiddleware.js - Multer)
       │    ├─ Validate MIME type
       │    ├─ Validate file size
       │    ├─ Save to /uploads folder
       │    └─ req.file = file metadata
       │
       └──→ uploadProjectFile (filesController.js)
            │
            ├─ ensureValidUpload(file)
            │  └─ Double check validation
            │
            ├─ uploadToCloudinary(file)
            │  ├─ Upload to https://cloudinary.com
            │  └─ Get secure URL back
            │
            ├─ Delete local file
            │  └─ fs.unlinkSync()
            │
            ├─ FileModel.create()
            │  └─ Save to MongoDB
            │
            ├─ Activity.log()
            │  └─ Log the action
            │
            └─ res.json()
               └─ Send success response
       ↓
┌─────────────────────────────────────┐
│  FRONTEND: Response Handler         │  (React Component)
│  - Check res.ok                     │
│  - Parse JSON response              │
│  - Update state/UI                  │
│  - Show success message             │
└──────┬──────────────────────────────┘
       │
       │ File now stored in:
       │
       ├─ CLOUDINARY (https://res.cloudinary.com/...)
       ├─ MONGODB (files collection)
       └─ UI updated with new file


════════════════════════════════════════════════════════════════════════════════

🔄 FILES INVOLVED IN THE PROCESS:
════════════════════════════════════════════════════════════════════════════════

FRONTEND FILES:
├─ client/src/components/FileUpload.jsx (या कोई component)
│  └─ File input element
│  └─ Upload button handler
│
└─ client/src/services/fileService.js
   ├─ uploadFile(projectId, file)
   ├─ getFiles(projectId)
   ├─ deleteFile(projectId, fileId)
   └─ getDownloadUrl(projectId, fileId)


BACKEND FILES:
├─ server/routes/fileRoutes.js
│  └─ Route definitions के साथ middleware chain
│
├─ server/middleware/authMiddleware.js
│  └─ protect middleware (JWT verify)
│
├─ server/middleware/projectAuthMiddleware.js
│  └─ checkProjectAccess middleware (membership check)
│
├─ server/middleware/uploadMiddleware.js
│  └─ Multer configuration
│  └─ Storage दिखादे
│  └─ File filter
│
├─ server/controllers/filesController.js
│  ├─ uploadProjectFile()
│  ├─ listProjectFiles()
│  ├─ getFileById()
│  ├─ deleteFile()
│  └─ downloadFile()
│
├─ server/config/cloudinary.js
│  └─ Cloudinary SDK configuration
│
├─ server/models/File.js
│  └─ MongoDB File schema
│
└─ server/models/Activity.js (optional)
   └─ Activity logging


CONFIGURATION FILES:
├─ .env (root project)
│  └─ CLOUDINARY_CLOUD_NAME
│  └─ CLOUDINARY_API_KEY
│  └─ CLOUDINARY_API_SECRET
│
└─ server/.env
   └─ Same credentials


════════════════════════════════════════════════════════════════════════════════

⚡ STEP BY STEP EXAMPLE: Document.pdf Upload करना
════════════════════════════════════════════════════════════════════════════════

1. User React app में जाता है
2. File input से "Document.pdf" select करता है
3. Upload button click करता है
4. fileService.uploadFile() call होता है
5. FormData बनता है { file: Document.pdf }
6. JWT token मिलता है
7. Fetch request जाता है:
   POST http://localhost:5000/api/files/507f1f77bcf86cd799439011/upload
   
8. Server पर fileRoutes में request पहुंचता है
9. protect middleware JWT को verify करता है ✅
10. checkProjectAccess project को check करता है ✅
11. Multer file को /uploads में save करता है:
    /home/ng/Desktop/phase_08_project/uploads/1728131456-789456-Document.pdf
    
12. uploadProjectFile controller:
    a) ensureValidUpload() → Valid ✅
    b) uploadToCloudinary() → Upload to cloud
       └─ Cloudinary को file भेजता है
       └─ Cloudinary HTTPS URL return करता है
       └─ Public ID: collabsphere/1728131456-Document
       
    c) Local file delete हो जाता है
    d) MongoDB में record create होता है:
       {
         _id: 507f1f77bcf86cd799439011,
         project: 507f1f77bcf86cd799439012,
         uploadedBy: 507f1f77bcf86cd799439013,
         originalName: "Document.pdf",
         fileName: "1728131456-789456-Document.pdf",
         filePath: "https://res.cloudinary.com/w5eyip68/image/upload/...",
         size: 2048576,
         cloudinaryPublicId: "collabsphere/1728131456-Document",
         resourceType: "raw"
       }
       
    e) Activity log होता है
    
13. Response frontend को मिलता है:
    {
      success: true,
      message: "File uploaded successfully",
      data: { file: {...} }
    }
    
14. React Component:
    - File list में नई file add हो जाती है
    - Success notification दिखता है
    - UI update हो जाता है
    
15. File अब accessible है:
    - Direct Cloudinary link से
    - /api/files/projectId/files/fileId से info
    - /api/files/projectId/files/fileId/download से download


════════════════════════════════════════════════════════════════════════════════

🎯 KEY POINTS:
════════════════════════════════════════════════════════════════════════════════

✨ File upload journey में involve files:
   1. fileService.js (API call करता है)
   2. fileRoutes.js (Routes define करता है)
   3. protect middleware (Auth verify करता है)
   4. projectAuthMiddleware.js (Access check करता है)
   5. uploadMiddleware.js (File save करता है और validate करता है)
   6. filesController.js (Logic handle करता है)
   7. cloudinary.js config (Cloudinary setup)
   8. File.js model (Database schema)

✨ File storage locations:
   1. Cloudinary (final URL storage)
   2. MongoDB (metadata storage)
   3. Local disk (temporary, फिर delete)

✨ Request flow:
   Frontend → Route → Middlewares → Controller → Cloudinary + MongoDB → Response

════════════════════════════════════════════════════════════════════════════════

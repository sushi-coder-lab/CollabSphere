🔴 "FAILED TO FETCH" ERROR - DEBUGGING GUIDE
═══════════════════════════════════════════════════════════════════════════════

जब आप file upload करते हो तो "failed to fetch" error आता है।
यह error मतलब है कि browser server तक request ही नहीं पहुंच सका।

आइए step by step debug करते हैं:

════════════════════════════════════════════════════════════════════════════════

✅ STEP 1: SERVER RUNNING IS या नहीं?
════════════════════════════════════════════════════════════════════════════════

Terminal में यह command चलाओ:

  lsof -i :5000

Expected Output:
  NODE      PID     USER   FD   TYPE DEVICE SIZE/OFF NODE NAME
  node      1234    ng    ... IPv4  ...     ...  5000 (LISTEN)

अगर ऐसा आए तो server RUNNING है ✅

अगर कुछ नहीं आए तो server नहीं चल रहा ❌
└─ FIX: cd server && node --watch server.js चलाओ


════════════════════════════════════════════════════════════════════════════════

✅ STEP 2: SERVER STATUS CHECK करो DIRECTLY
════════════════════════════════════════════════════════════════════════════════

NEW TERMINAL में यह command चलाओ:

  curl -X GET http://localhost:5000/api/health

Expected Response:
  {
    "success": true,
    "message": "CollabSphere API is running",
    "data": {
      "status": "healthy",
      "database": "connected"
    }
  }

अगर ऐसा आए तो server WORKING है ✅

अगर error आए तो:
  └─ "Connection refused" → Server नहीं चल रहा
  └─ "CORS error" → Vite dev server proxy issue


════════════════════════════════════════════════════════════════════════════════

✅ STEP 3: VITE PROXY CHECK करो
════════════════════════════════════════════════════════════════════════════════

File: client/vite.config.js

देखो कि proxy सही configured है:

  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',   ← Server URL
        changeOrigin: true
      },
      '/uploads': {
        target: 'http://localhost:5000',
        changeOrigin: true
      }
    }
  }

✓ PORT 5173 पर dev server चल रहा है
✓ /api को 5000 पर proxy किया जा रहा है


════════════════════════════════════════════════════════════════════════════════

✅ STEP 4: BROWSER CONSOLE में ERROR देखो
════════════════════════════════════════════════════════════════════════════════

1. Browser खोलो (Chrome/Firefox/Safari)
2. F12 दबाओ (DevTools खोलने के लिए)
3. Console tab जाओ
4. File upload करो
5. Error message देखो

Common Errors और उनके solutions:

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

ERROR 1: "Failed to fetch"
────────────────────────────────────────────────────────────────────────────
Meaning: Server connection नहीं हुआ

Reasons:
├─ Server नहीं चल रहा (Port 5000)
├─ Firewall को port को block किया है
├─ localhost को resolve नहीं कर रहा
└─ Network issue

Solutions:
├─ 1. Ensure server is running: cd server && node --watch server.js
├─ 2. Check port: lsof -i :5000
├─ 3. Test health endpoint: curl http://localhost:5000/api/health
├─ 4. Check network tab in DevTools
└─ 5. Restart both server और client

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

ERROR 2: "CORS error - Origin not allowed"
────────────────────────────────────────────────────────────────────────────
Meaning: Server ने CORS policy से request को reject किया

Reason: CLIENT_URL सही नहीं है

Solution:
├─ .env file में देखो:
│  CLIENT_URL=http://localhost:5173
│
├─ अगर गलत है तो fix करो
└─ Server restart करो

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

ERROR 3: "401 Unauthorized"
────────────────────────────────────────────────────────────────────────────
Meaning: JWT token सही नहीं है

Reasons:
├─ User login नहीं किया
├─ Token expired हो गया
├─ Token localStorage में नहीं है
└─ Token गलत format में है

Solutions:
├─ 1. Login फिर से करो
├─ 2. localStorage check करो (DevTools → Application → Storage)
└─ 3. Token refresh करो

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

ERROR 4: "403 Forbidden"
────────────────────────────────────────────────────────────────────────────
Meaning: User को project access नहीं है

Reasons:
├─ User project का owner नहीं है
├─ User project का member नहीं है
└─ Project exist नहीं करता

Solutions:
├─ 1. Check ki project ID सही है
├─ 2. Ensure user project member है
└─ 3. DevTools → Network से request देखो


════════════════════════════════════════════════════════════════════════════════

✅ STEP 5: NETWORK TAB में REQUEST CHECK करो
════════════════════════════════════════════════════════════════════════════════

Browser DevTools में:

1. F12 → Network tab खोलो
2. File upload करो
3. Request को देखो जो `/api/files/...` को call करता है

Check करने वाली चीजें:

┌─ REQUEST ──────────────────────────────────────────────────────────┐
│ Method: POST ✓                                                     │
│ URL: http://localhost:5173/api/files/{projectId}/upload ✓         │
│ Headers:                                                           │
│  ├─ Authorization: Bearer <token> ✓ (होनी चाहिए)                  │
│  └─ Content-Type: (FormData तो auto होता है)                      │
│ Status Query:                                                      │
│  ├─ 201 Created ✓ (success)                                       │
│  ├─ 400 Bad Request (validation error)                            │
│  ├─ 401 Unauthorized (token issue)                                │
│  ├─ 403 Forbidden (access denied)                                 │
│  ├─ 500 Server Error (backend crash)                              │
│  └─ 0 (Network error - server unreachable)                        │
└────────────────────────────────────────────────────────────────────┘


════════════════════════════════════════════════════════════════════════════════

✅ STEP 6: SERVER LOGS को देखो
════════════════════════════════════════════════════════════════════════════════

Server जहाँ चल रहा है वहाँ terminal में logs दिखेंगे:

[CollabSphere API] Server listening on port 5000 in development mode
[MongoDB] Connected successfully: ...

जब आप file upload करते हो:

──────────────────────────────────────────────────────────────────────
SUCCESS होने पर:
──────────────────────────────────────────────────────────────────────
POST /api/files/507f1f77bcf86cd799439011/upload 201
[File] Uploaded: Document.pdf (2048576 bytes)

──────────────────────────────────────────────────────────────────────
ERROR होने पर:
──────────────────────────────────────────────────────────────────────
POST /api/files/507f1f77bcf86cd799439011/upload 400
Error: Unsupported file type

या

POST /api/files/507f1f77bcf86cd799439011/upload 401
Error: JWT token invalid


════════════════════════════════════════════════════════════════════════════════

🔧 MOST COMMON ISSUES & INSTANT FIXES:
════════════════════════════════════════════════════════════════════════════════

ISSUE #1: "Failed to fetch" - Server port on सही नहीं है
────────────────────────────────────────────────────────────────────────────

CHECK:
  1. lsof -i :5000
  2. curl http://localhost:5000/api/health

FIX:
  1. Kill existing process: lsof -ti:5000 | xargs kill -9
  2. Start fresh: cd server && node --watch server.js
  3. Verify: curl http://localhost:5000/api/health


════════════════════════════════════════════════════════════════════════════════

ISSUE #2: Proxy नहीं काम कर रहा है
────────────────────────────────────────────────────────────────────────────

CHECK:
  1. vite.config.js में proxy सही configured है?
  2. Client port 5173 पर है?
  3. Server port 5000 पर है?

FIX:
  1. Ensure vite.config.js:
     
     server: {
       port: 5173,
       proxy: {
         '/api': {
           target: 'http://localhost:5000',
           changeOrigin: true
         }
       }
     }

  2. Restart Vite: cd client && npm run dev


════════════════════════════════════════════════════════════════════════════════

ISSUE #3: CORS error से request reject हो रही है
────────────────────────────────────────────────────────────────────────────

CHECK:
  1. .env में CLIENT_URL: http://localhost:5173 है?
  2. Server और client दोनों run हो रहे हैं?

FIX:
  .env में ensure करो:
  
  CLIENT_URL=http://localhost:5173
  
  फिर Server restart करो:
  
  cd server && node --watch server.js


════════════════════════════════════════════════════════════════════════════════

ISSUE #4: Token issue (401 Unauthorized)
────────────────────────────────────────────────────────────────────────────

CHECK:
  1. Browser DevTools → Application → Storage → localStorage
  2. देखो "collabsphere_token" है या नहीं

FIX:
  1. Login फिर से करो
  2. Token generate होगा
  3. फिर upload करो


════════════════════════════════════════════════════════════════════════════════

⚡ COMPLETE DEBUGGING CHECKLIST:
════════════════════════════════════════════════════════════════════════════════

❌ Server नहीं चल रहा
  → cd server && node --watch server.js

❌ Port 5000 occupy है
  → lsof -ti:5000 | xargs kill -9

❌ Vite proxy नहीं काम कर रहा
  → npm install (फिर) && npm run dev

❌ CORS error
  → .env में CLIENT_URL check करो

❌ 401 Unauthorized
  → Login फिर से करो

❌ 403 Forbidden
  → Project membership check करो

❌ File validation error
  → Accepted file types check करो

❌ Cloudinary error
  → .env में CLOUDINARY_* credentials check करो


════════════════════════════════════════════════════════════════════════════════

📋 QUICK TERMINAL COMMANDS:
════════════════════════════════════════════════════════════════════════════════

# Check server status
lsof -i :5000

# Test API health
curl -X GET http://localhost:5000/api/health

# Kill port 5000
lsof -ti:5000 | xargs kill -9

# Check logs
tail -f /var/log/syslog  (अगर exist करे तो)

# Network diagnostics
ping localhost
netstat -an | grep 5000


════════════════════════════════════════════════════════════════════════════════

🎯 SOLUTION SUMMARY:
════════════════════════════════════════════════════════════════════════════════

"Failed to fetch" का solution:

1. ENSURE SERVER IS RUNNING
   └─ cd server && node --watch server.js

2. TEST SERVER DIRECTLY
   └─ curl http://localhost:5000/api/health

3. CHECK VITE PROXY
   └─ vite.config.js में proxy सही है

4. RESTART CLIENT
   └─ cd client && npm run dev

5. LOGIN AGAIN
   └─ Make sure you're authenticated

6. CHECK BROWSER CONSOLE
   └─ F12 → Console tab → Error message देखो

7. CHECK NETWORK TAB
   └─ F12 → Network tab → Request details देखो


════════════════════════════════════════════════════════════════════════════════

अगर अभी भी काम नहीं हो रहा तो:

1. Terminal output screenshot भेज
2. Browser console error भेज
3. Network tab की screenshot भेज
4. Project ID की screenshot भेज

तो मैं और specific help दे सकूंगा! 🔧

════════════════════════════════════════════════════════════════════════════════

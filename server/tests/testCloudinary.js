import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load env variables FIRST
dotenv.config({ path: path.join(__dirname, '../../.env') });

console.log('🧪 CLOUDINARY SETUP TEST\n');
console.log('═══════════════════════════════════════\n');

// Test 1: Check environment variables
console.log('✓ Test 1: Environment Variables');
console.log('  CLOUDINARY_CLOUD_NAME:', process.env.CLOUDINARY_CLOUD_NAME ? '✅ SET (' + process.env.CLOUDINARY_CLOUD_NAME + ')' : '❌ MISSING');
console.log('  CLOUDINARY_API_KEY:', process.env.CLOUDINARY_API_KEY ? '✅ SET' : '❌ MISSING');
console.log('  CLOUDINARY_API_SECRET:', process.env.CLOUDINARY_API_SECRET ? '✅ SET' : '❌ MISSING');
console.log('');

// Test 2: Check if configured
const isConfigured = Boolean(
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET
);

console.log('✓ Test 2: Cloudinary Configuration Status');
console.log('  Is Configured:', isConfigured ? '✅ YES' : '❌ NO');
console.log('');

// Test 3: Now import cloudinary
console.log('✓ Test 3: Importing Cloudinary Module');
try {
  const { default: cloudinary } = await import('../config/cloudinary.js');
  console.log('  Status: ✅ Successfully imported');
  console.log('');
  
  // Test 4: Connection test
  console.log('✓ Test 4: Cloudinary Connection Test');
  if (isConfigured) {
    try {
      const result = await new Promise((resolve, reject) => {
        cloudinary.api.ping((error, result) => {
          if (error) reject(error);
          else resolve(result);
        });
      });
      
      console.log('  Status: ✅ CONNECTION SUCCESSFUL');
      console.log('  Response:', result);
      console.log('');
      console.log('═══════════════════════════════════════');
      console.log('✅ CLOUDINARY SETUP IS COMPLETE AND WORKING!');
      console.log('═══════════════════════════════════════');
    } catch (error) {
      console.log('  Status: ⚠️  Connection attempt made');
      console.log('  Note:', error.message);
      console.log('');
      if (error.message.includes('unauthorized')) {
        console.log('  ⚠️  Your Cloudinary credentials might be invalid.');
        console.log('  Please verify them at: https://cloudinary.com/console');
      }
      console.log('');
      console.log('═══════════════════════════════════════');
      console.log('⚠️  Credentials loaded but connection failed');
      console.log('═══════════════════════════════════════');
    }
  } else {
    console.log('  Status: ⚠️  SKIPPED - Cloudinary not configured');
    console.log('');
    console.log('═══════════════════════════════════════');
    console.log('❌ Missing environment variables');
    console.log('═══════════════════════════════════════');
  }
} catch (error) {
  console.log('  Status: ❌ Import failed');
  console.log('  Error:', error.message);
  console.log('');
  console.log('═══════════════════════════════════════');
  console.log('❌ Failed to import Cloudinary');
  console.log('═══════════════════════════════════════');
}

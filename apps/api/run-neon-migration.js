const { execSync } = require('child_process');

// Yahan quotes (") ke andar aapka Neon URL hai
const neonUrl = "postgresql://neondb_owner:npg_THMZWhxlY7w9@ep-calm-snow-be8yg25f-pooler.c-9.us-east-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require";

console.log("Connecting to Neon and running migrations...");

try {
  // Ye command ke andar hi environment variable set karke migration chalata hai
  execSync('npx node-pg-migrate up', {
    env: { ...process.env, DATABASE_URL: neonUrl },
    stdio: 'inherit'
  });
} catch (error) {
  console.error("Migration failed");
}
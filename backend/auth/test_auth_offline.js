const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

const secret = process.env.jwtSecret || 'eskillveda_auth_secret_key_987654321';

async function testAuthUnit() {
  console.log("--- Testing Auth Unit & Token Generation ---");
  
  // 1. Password Hashing
  const password = "SecureStudentPass123!";
  const hash = await bcrypt.hash(password, 10);
  const isMatch = await bcrypt.compare(password, hash);
  if (!isMatch) throw new Error("Password hashing verification failed");
  console.log("  [PASS] Password Hashing & Bcrypt Verification");

  // 2. JWT Generation & Verification
  const userPayload = {
    id: "usr_mock_12345",
    name: "Alex Dev",
    email: "alex.dev@eskillveda.com",
    role: "student"
  };
  const token = jwt.sign(userPayload, secret, { expiresIn: "7d" });
  console.log("  [PASS] JWT Token Generation: Token length =", token.length);

  const decoded = jwt.verify(token, secret);
  if (decoded.email !== userPayload.email || decoded.role !== userPayload.role) {
    throw new Error("JWT Payload mismatch");
  }
  console.log("  [PASS] JWT Verification & Payload Integrity:", decoded.email, `(${decoded.role})`);
  console.log("✅ Auth Unit Test Completed Successfully!");
}

testAuthUnit().catch(err => {
  console.error("Auth Unit Test Error:", err);
  process.exit(1);
});

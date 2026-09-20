async function testAuth() {
  const email = `test_${Math.random().toString(36).substring(2, 7)}@eskillveda.com`;
  const name = 'Test Real User';
  const password = 'Password123!';
  const role = 'mentor';

  console.log(`\n--- 1. Testing Signup with: ${email} ---`);
  try {
    const signupRes = await fetch('http://127.0.0.1:5000/signup', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name,
        email,
        password,
        role
      })
    });
    console.log('Signup Response Status:', signupRes.status);
    const data = await signupRes.json();
    console.log('Signup Data:', data);
    console.log('Signup Token Received:', data?.token ? 'YES' : 'NO');
    if (data?.token) {
      console.log('Decoded Payload Example (base64):', data.token.split('.')[1]);
    }
  } catch (error) {
    console.error('Signup Failed:', error.message);
    return;
  }

  console.log(`\n--- 2. Testing Login with: ${email} ---`);
  try {
    const loginRes = await fetch('http://127.0.0.1:5000/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email,
        password
      })
    });
    console.log('Login Response Status:', loginRes.status);
    const data = await loginRes.json();
    console.log('Login Data:', data);
    console.log('Login Token Received:', data?.token ? 'YES' : 'NO');
  } catch (error) {
    console.error('Login Failed:', error.message);
  }
}

testAuth();

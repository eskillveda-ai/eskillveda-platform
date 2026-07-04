async function testSocial() {
  const providers = ['Google', 'LinkedIn', 'Microsoft'];
  for (const provider of providers) {
    console.log(`\n--- Testing Student Social Login for: ${provider} ---`);
    try {
      const res = await fetch('http://127.0.0.1:5000/social-login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: provider === 'Google' ? 'Aarav Sharma' : provider === 'LinkedIn' ? 'Rohan Gupta' : 'Ananya Iyer',
          email: provider === 'Google' ? 'aarav@eskillveda.com' : provider === 'LinkedIn' ? 'rohan@eskillveda.com' : 'ananya@eskillveda.com',
          role: 'student',
          provider: provider
        })
      });
      const data = await res.json();
      console.log('Response Status:', res.status);
      console.log('Response Data:', data);
      if (data.token) {
        const payload = JSON.parse(Buffer.from(data.token.split('.')[1], 'base64').toString('utf8'));
        console.log('Decoded Token Payload:', payload);
      }
    } catch (e) {
      console.error(e);
    }
  }
}
testSocial();

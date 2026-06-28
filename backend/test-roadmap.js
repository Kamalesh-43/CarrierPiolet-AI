async function testApi() {
  const timestamp = Date.now();
  const email = "test_" + timestamp + "@example.com";
  const regRes = await fetch('http://localhost:5000/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Test User',
      email,
      password: 'Password123!',
      confirmPassword: 'Password123!'
    })
  });
  
  const regData = await regRes.json();
  if (!regRes.ok) {
    console.log('Reg failed:', regData);
    return;
  }
  const token = regData.data.token;
  
  console.log('Token received');

  const res = await fetch('http://localhost:5000/api/roadmap/generate', {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': "Bearer " + token
    },
    body: JSON.stringify({
      targetRole: 'Full Stack Developer',
      dailyStudyTime: 2
    })
  });

  const data = await res.json();
  if (!res.ok) {
    console.log('HTTP ERROR STATUS:', res.status);
    console.log('HTTP ERROR DATA:', data);
  } else {
    console.log('SUCCESS:', data);
  }
}
testApi();

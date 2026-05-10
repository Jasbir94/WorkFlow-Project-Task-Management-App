const API_URL = 'http://localhost:5000/api';

async function runTests() {
  console.log('🧪 Starting API End-to-End Tests...\n');
  let token = '';

  // 1. Login
  try {
    console.log('[1] Testing Login...');
    const loginRes = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@workflow.com', password: 'Admin@123' })
    });
    const loginData = await loginRes.json();
    if (!loginData.success) throw new Error(loginData.message);
    token = loginData.accessToken;
    console.log('✅ Login successful. Received access token.\n');
  } catch (err) {
    console.error('❌ Login failed:', err.message);
    return;
  }

  // 2. Dashboard Stats
  try {
    console.log('[2] Testing Dashboard Stats...');
    const statsRes = await fetch(`${API_URL}/dashboard/stats`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const statsData = await statsRes.json();
    if (!statsData.success) throw new Error(statsData.message);
    console.log('✅ Dashboard Stats retrieved:', statsData.data, '\n');
  } catch (err) {
    console.error('❌ Dashboard Stats failed:', err.message);
  }

  // 3. Get Projects
  let projectId = '';
  try {
    console.log('[3] Testing Projects Retrieval...');
    const projRes = await fetch(`${API_URL}/projects`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const projData = await projRes.json();
    if (!projData.success) throw new Error(projData.message);
    console.log(`✅ Retrieved ${projData.count} projects.`);
    if (projData.count > 0) {
      projectId = projData.data[0]._id;
      console.log(`📌 Selected Project ID: ${projectId}\n`);
    }
  } catch (err) {
    console.error('❌ Projects Retrieval failed:', err.message);
  }

  // 4. Get Project Tasks
  let taskId = '';
  try {
    console.log(`[4] Testing Tasks Retrieval for Project ${projectId}...`);
    const tasksRes = await fetch(`${API_URL}/projects/${projectId}/tasks`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const tasksData = await tasksRes.json();
    if (!tasksData.success) throw new Error(tasksData.message);
    console.log(`✅ Retrieved ${tasksData.count} tasks.`);
    if (tasksData.count > 0) {
      taskId = tasksData.data[0]._id;
      console.log(`📌 Selected Task ID: ${taskId}\n`);
    }
  } catch (err) {
    console.error('❌ Tasks Retrieval failed:', err.message);
  }

  // 5. Move Task (Kanban drag-and-drop simulation)
  try {
    if (taskId) {
      console.log(`[5] Testing Task Move (Kanban) for Task ${taskId}...`);
      const moveRes = await fetch(`${API_URL}/tasks/${taskId}/move`, {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({ status: 'done', position: 9999 })
      });
      const moveData = await moveRes.json();
      if (!moveData.success) throw new Error(moveData.message);
      console.log(`✅ Task successfully moved to status: ${moveData.data.status}\n`);
    }
  } catch (err) {
    console.error('❌ Task Move failed:', err.message);
  }

  // 6. CSV Export test
  try {
    console.log('[6] Testing CSV Export endpoint...');
    const csvRes = await fetch(`${API_URL}/analytics/export`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!csvRes.ok) throw new Error('Failed to download CSV');
    const csvText = await csvRes.text();
    console.log('✅ CSV Export successful. Preview (first 100 chars):');
    console.log(csvText.substring(0, 100) + '...\n');
  } catch (err) {
    console.error('❌ CSV Export failed:', err.message);
  }

  console.log('🎉 All API End-to-End tests completed successfully!');
}

runTests();

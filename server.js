const express = require('express');
const cors = require('cors');
const fs = require('fs-extra');
const path = require('path');
const { exec } = require('child_process');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));
app.use('/output', express.static('output'));

// Ensure directories exist
fs.ensureDirSync(path.join(__dirname, 'output'));
fs.ensureDirSync(path.join(__dirname, 'public'));
fs.ensureDirSync(path.join(__dirname, 'temp'));

// API Routes
app.get('/api/stats', async (req, res) => {
  try {
    const outputDir = path.join(__dirname, 'output');
    const sites = await fs.readdir(outputDir);
    res.json({
      totalSites: sites.length,
      processing: 0,
      credits: 701
    });
  } catch (error) {
    res.json({ totalSites: 0, processing: 0, credits: 701 });
  }
});

app.get('/api/websites', async (req, res) => {
  try {
    const outputDir = path.join(__dirname, 'output');
    const sites = await fs.readdir(outputDir);
    const websites = sites.map((site, index) => ({
      id: index + 1,
      name: site,
      url: `http://localhost:${PORT}/output/${site}/index.html`
    }));
    res.json(websites);
  } catch (error) {
    res.json([]);
  }
});

app.post('/api/generate', async (req, res) => {
  const { siteName, products } = req.body;
  
  res.json({ 
    success: true, 
    message: 'Generation started for ' + siteName
  });
  
  // Run generator in background
  const command = `node generator.js --siteName "${siteName}" --products ${products || 20}`;
  exec(command, (error, stdout, stderr) => {
    if (error) {
      console.error('Generation error:', error);
    } else {
      console.log('Site generated:', siteName);
    }
  });
});

// Simple dashboard
app.get('/', (req, res) => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>BulkWeb Generator</title>
      <script src="https://cdn.tailwindcss.com"></script>
    </head>
    <body class="bg-gray-100">
      <div class="container mx-auto p-8">
        <h1 class="text-4xl font-bold mb-8 text-blue-600">BulkWeb Generator Dashboard</h1>
        
        <div class="bg-white rounded-lg shadow p-6 mb-8">
          <h2 class="text-2xl font-semibold mb-4">Generate New Website</h2>
          <form id="genForm">
            <input type="text" id="siteName" placeholder="Website Name" required 
                   class="w-full p-2 border rounded mb-4">
            <input type="number" id="products" placeholder="Number of Products" value="20" 
                   class="w-full p-2 border rounded mb-4">
            <button type="submit" 
                    class="bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600">
              Generate Website
            </button>
          </form>
        </div>
        
        <div class="bg-white rounded-lg shadow p-6">
          <h2 class="text-2xl font-semibold mb-4">Generated Websites</h2>
          <div id="websites">Loading...</div>
        </div>
      </div>
      
      <script>
        async function loadWebsites() {
          const resp = await fetch('/api/websites');
          const sites = await resp.json();
          document.getElementById('websites').innerHTML = sites.length 
            ? sites.map(s => '<div class="p-2 border-b"><a href="' + s.url + '" target="_blank" class="text-blue-500 hover:underline">' + s.name + '</a></div>').join('')
            : 'No websites generated yet';
        }
        
        document.getElementById('genForm').addEventListener('submit', async (e) => {
          e.preventDefault();
          const data = {
            siteName: document.getElementById('siteName').value,
            products: document.getElementById('products').value
          };
          const resp = await fetch('/api/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
          });
          const result = await resp.json();
          alert(result.message);
          setTimeout(loadWebsites, 3000);
        });
        
        loadWebsites();
      </script>
    </body>
    </html>
  `;
  res.send(html);
});

// Start server
app.listen(PORT, () => {
  console.log('====================================');
  console.log('   BulkWeb Generator Server');
  console.log('====================================');
  console.log('Server running at: http://localhost:' + PORT);
  console.log('Press Ctrl+C to stop the server');
});
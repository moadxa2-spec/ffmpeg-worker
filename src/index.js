import { Container, getRandom } from "@cloudflare/containers";

export class FFmpegContainer extends Container {
  defaultPort = 8080;
  sleepAfter = "10m";
  
  async onStart() {
    console.log("FFmpeg container starting...");
  }
  
  async onStop() {
    console.log("FFmpeg container stopping...");
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    
    // Handle CORS preflight requests
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
          'Access-Control-Max-Age': '86400',
        },
      });
    }
    
    // Serve a simple status page at root
    if (url.pathname === '/') {
      return new Response(`
<!DOCTYPE html>
<html>
<head>
    <title>FFmpeg Worker</title>
    <style>
        body { font-family: monospace; background: #1a1a1a; color: #00ff00; padding: 20px; }
        .container { max-width: 800px; margin: 0 auto; }
        .status { padding: 20px; background: #000; border: 1px solid #00ff00; border-radius: 5px; }
        .endpoint { background: #333; padding: 10px; margin: 10px 0; border-radius: 3px; }
        code { color: #ff6b35; }
    </style>
</head>
<body>
    <div class="container">
        <h1>🎬 FFmpeg Worker Status</h1>
        <div class="status">
            <p>✅ FFmpeg Worker is running</p>
            <p>🚀 Ready to process media files</p>
            <p>🌐 Worker URL: <code>${url.origin}</code></p>
        </div>
        
        <h2>Available Endpoints:</h2>
        <div class="endpoint">
            <strong>POST</strong> <code>/api/ffmpeg</code> - Process media files
        </div>
        
        <h2>Usage:</h2>
        <p>Send a POST request with:</p>
        <ul>
            <li><code>file</code> - Media file to process</li>
            <li><code>command</code> - FFmpeg command parameters</li>
        </ul>
        
        <p>Use the web interface at your Pages URL to interact with this worker.</p>
    </div>
</body>
</html>`, {
        headers: { 'Content-Type': 'text/html' },
      });
    }
    
    // Handle FFmpeg API requests
    if (url.pathname.startsWith('/api/ffmpeg')) {
      try {
        // Get a container instance (load balance across 3 instances)
        const container = getRandom(env.FFMPEG_CONTAINER, 3);
        
        // Forward the request to the container
        const response = await container.fetch(request);
        
        // Add CORS headers to the response
        const newResponse = new Response(response.body, {
          status: response.status,
          statusText: response.statusText,
          headers: {
            ...Object.fromEntries(response.headers),
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type',
          },
        });
        
        return newResponse;
      } catch (error) {
        console.error('Container error:', error);
        return new Response(JSON.stringify({ 
          error: 'Container processing failed', 
          details: error.message 
        }), {
          status: 500,
          headers: { 
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
          },
        });
      }
    }
    
    return new Response('Not Found', { 
      status: 404,
      headers: {
        'Access-Control-Allow-Origin': '*',
      },
    });
  },
};
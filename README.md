# FFmpeg Worker

A Cloudflare Worker with containerized FFmpeg for video processing.

## 🚀 Features

- **FFmpeg Container** - Full FFmpeg capabilities in a serverless container
- **Auto-scaling** - Load balances across multiple container instances
- **File Processing** - Supports video, audio, and image formats
- **Security** - Command sanitization and file type validation
- **CORS Support** - Works with web frontends
- **Health Monitoring** - Built-in health checks and logging

## 📦 Architecture

```
Web Interface → Cloudflare Worker → FFmpeg Container
     ↓                ↓                    ↓
  User uploads    Routes requests    Processes media
     files        Load balances       Returns files
```

## 🛠️ Setup

### Prerequisites

1. **Cloudflare Account** with Workers Paid plan (required for containers)
2. **Wrangler CLI** installed: `npm install -g wrangler`
3. **Docker** (for local testing)

### Deployment

1. **Clone Repository**:
   ```bash
   git clone https://github.com/askreeves/ffmpeg-worker.git
   cd ffmpeg-worker
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Login to Cloudflare**:
   ```bash
   wrangler login
   ```

4. **Deploy**:
   ```bash
   npm run deploy
   ```

## 🔧 Configuration

### Container Settings
- **Instances**: 3 (for load balancing)
- **Port**: 8080
- **Sleep After**: 10 minutes of inactivity
- **Timeout**: 5 minutes per operation

### Supported File Types
- **Video**: mp4, avi, mov, mkv, webm, flv, m4v, 3gp
- **Audio**: mp3, wav, flac, aac, ogg, wma, m4a
- **Image**: jpg, jpeg, png, gif, bmp, tiff, webp

## 📡 API Reference

### POST /api/ffmpeg

Process media files with FFmpeg.

**Request:**
- Method: `POST`
- Content-Type: `multipart/form-data`
- Body:
  - `file`: Media file to process
  - `command`: FFmpeg command (without 'ffmpeg' prefix)

**Example:**
```bash
curl -X POST \
  -F "file=@input.mp4" \
  -F "command=-i input.mp4 -c:v libx264 -crf 23 output.mp4" \
  https://your-worker.workers.dev/api/ffmpeg
```

**Response:**
- Success: Returns processed file as download
- Error: JSON with error details

### GET /

Returns worker status and documentation.

### GET /health

Container health check endpoint.

## 🎬 Common FFmpeg Commands

### Video Compression
```bash
-i input.mp4 -c:v libx264 -crf 23 -c:a aac -b:a 128k output.mp4
```

### Extract Audio
```bash
-i input.mp4 -vn -c:a libmp3lame -b:a 192k output.mp3
```

### Resize Video
```bash
-i input.mp4 -vf scale=1280:720 -c:a copy output.mp4
```

### Generate Thumbnail
```bash
-i input.mp4 -ss 00:00:01 -vframes 1 thumbnail.jpg
```

### Create GIF
```bash
-i input.mp4 -vf "fps=10,scale=320:-1:flags=lanczos" -t 10 output.gif
```

## 🔒 Security

- **Command Sanitization**: Prevents dangerous shell operations
- **File Type Validation**: Only allows media file uploads
- **Size Limits**: 100MB maximum file size
- **Timeout Protection**: 5-minute processing limit
- **Isolated Containers**: Each request runs in isolation

## 📊 Monitoring

- **Logs**: Available via `wrangler tail`
- **Metrics**: Cloudflare dashboard shows usage stats
- **Health Checks**: Built-in endpoint monitoring

## 🐛 Troubleshooting

### Common Issues

1. **Container Not Starting**
   - Check Cloudflare account has Workers Paid plan
   - Verify container configuration in `wrangler.toml`

2. **Processing Timeout**
   - Large files may exceed 5-minute limit
   - Consider splitting operations or using simpler commands

3. **Command Errors**
   - Ensure FFmpeg syntax is correct
   - Check that input/output filenames match command

### Debug Commands

```bash
# View logs
wrangler tail

# Test deployment
wrangler dev

# Check container status
curl https://your-worker.workers.dev/health
```

## 🚀 Performance

- **Cold Start**: ~2-3 seconds for new containers
- **Warm Requests**: Sub-second response time
- **Concurrent**: Handles multiple requests across instances
- **Global**: Deployed to Cloudflare's edge network

## 📄 License

MIT License - see LICENSE file for details.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

---

Built with ❤️ for the Cloudflare ecosystem
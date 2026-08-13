const express = require('express')
const morgan = require('morgan')
const cors = require('cors')
const fs = require('fs')
const path = require('path')
const multer = require('multer')
const { request } = require('http')
const ffmpeg = require('fluent-ffmpeg')
const ffmpegPath = require('ffmpeg-static')
const { type } = require('os')
const ffprobePath = require('ffprobe-static').path

const app = express()

app.use(express.json())
app.use(express.static(path.join(__dirname, '..', 'qubeTube', 'dist')))
app.use(cors())

ffmpeg.setFfmpegPath(ffmpegPath)
ffmpeg.setFfprobePath(ffprobePath)

const uploadsDir = path.join(__dirname, 'uploads')
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const folder = file.fieldname === 'thumbnail' ? 'thumbnails' : 'media'
    cb(null, path.join(uploadsDir, folder))
  },
//   filename: (req, file, cb) => {
//     cb(null, `${Date.now()}-${file.originalname}`)
//   }
})

const upload = multer({ storage })
app.use('/uploads', express.static(uploadsDir))

const mediaFilePath = path.join(__dirname, 'media.json')
const queuesFilePath = path.join(__dirname, 'queues.json')
const tagsFilePath = path.join(__dirname, 'tags.json')

const getMedia = () => JSON.parse(fs.readFileSync(mediaFilePath, 'utf8'))
const saveMedia = (data) => fs.writeFileSync(mediaFilePath, JSON.stringify(data, null, 2))
const getQueues = () => JSON.parse(fs.readFileSync(queuesFilePath, 'utf8'))
const saveQueues = (data) => fs.writeFileSync(queuesFilePath, JSON.stringify(data, null, 2))
const getTags = () => JSON.parse(fs.readFileSync(tagsFilePath, 'utf8'))
const saveTags = (data) => fs.writeFileSync(tagsFilePath, JSON.stringify(data, null, 2))

morgan.token('body', (request, response) => {
  if (request.method === 'POST') {
    return JSON.stringify(request.body)
  }
  return ''
})

app.use(morgan(':method :url :status :res[content-length] - :response-time ms :body'))

app.get('/', (request, response) => {
    response.send('<div><a href="/api">/api</a></div>')
})

app.get('/api', (request, response) => {
    response.send('<div><a href="/">../</a></div><div><a href="/api/queues">/queues</a></div><div><a href="/api/tags">/tags</a></div><div><a href="/api/media">/media</a></div>')
})

app.get('/api/media', (request, response) => {
    response.json(getMedia())
})

app.get('/api/queues', (request, response) => {
    response.json(getQueues())
})

app.get('/api/tags', (request, response) => {
    response.json(getTags())
})

app.get('/api/media/:id', (request, response) => {
    const id = request.params.id
    const mediaList = getMedia()
    const media = mediaList.find(media => media.id === id)

    if (media) {
        response.json(media)
    } else {
        response.status(404).end()
    }
})

app.get('/api/queues/:id', (request, response) => {
    const id = request.params.id
    const queues = getQueues()
    const queue = queues.find(queue => queue.id === id)

    if (queue) {
        response.json(queue)
    } else {
        response.status(404).end()
    }
})

app.get('/api/tags/:id', (request, response) => {
    const id = request.params.id
    const tags = getTags()
    const tag = tags.find(tag => tags.id === id)

    if (tag) {
        response.json(tag)
    } else {
        response.status(404).end()
    }
})

app.delete('/api/media/:id', (request, response) => {
  const id = request.params.id
  const media = getMedia()
  const filteredMedia = media.filter(media => media.id !== id)

  saveMedia(filteredMedia)
  response.status(204).end()
})

app.delete('/api/queues/:id', (request, response) => {
  const id = request.params.id
  const queues = getQueues()
  const filteredQueues = queues.filter(queue => queue.id !== id)

  saveMedia(filteredQueues)
  response.status(204).end()
})

app.delete('/api/tags/:id', (request, response) => {
  const id = request.params.id
  const tags = getTags()
  const filteredTags = tags.filter(tag => tag.id !== id)
c
  saveMedia(filteredTags)
  response.status(204).end()
})

const generateId = (length) => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';

    for (let i = 0; i < length; i++) {
        const randomIndex = Math.floor(Math.random() * chars.length);
        result += chars.charAt(randomIndex);
    }
    return result;
}

const generateRandomThumbnailFromMedia = (mediaPath, mediaFilename) => {
  return new Promise((resolve, reject) => {
    ffmpeg.ffprobe(mediaPath, (err, metadata) => {
      if (err) return reject(err)
      const duration = metadata.format.duration || 1
      const timestamp = Math.min(Math.max(1, Math.random() * duration), duration - 0.1)
      const thumbName = `${mediaFilename}`
      const thumbFolder = path.join(uploadsDir, 'thumbnails')
      const thumbPath = path.join(thumbFolder, thumbName)

      ffmpeg(mediaPath)
        .screenshots({
          timestamps: [timestamp],
          filename: thumbName,
          folder: thumbFolder,
        //   size: '320x240'
        })
        .on('end', () => resolve(`/uploads/thumbnails/${thumbName}`))
        .on('error', reject)
    })
  })
}

app.post('/api/media', upload.fields([
    { name: 'media', maxCount: 1 },
    { name: 'thumbnail', maxCount: 1 }
  ]),
  async (request, response) => {
    const mediaFile = request.files.media?.[0]
    const thumbFile = request.files.thumbnail?.[0]
    const body = request.body

    if (!mediaFile || !body.title || !body.type) {
        return response.status(400).json({ error: 'media file, title, or type missing' })
    }

    const thumbnail = thumbFile
        ? `/uploads/thumbnails/${thumbFile.filename}`
        : `${await generateRandomThumbnailFromMedia(mediaFile.path, mediaFile.filename)}.png`

    const date = new Date()

    const mediaList = getMedia()
    const media = {
        title: body.title,
        id: generateId(9),
        description: body.description || '',
        type: body.type,

        link: `/uploads/media/${mediaFile.filename}`,
        filename: mediaFile.filename,
        originalName: mediaFile.originalname,
        mimeType: mediaFile.mimetype,

        thumbnail: thumbnail,

        views: 0,
        likes: { positive: 0, negative: 0 },
        uploaded: {
            day: date.getUTCDate(),
            month: date.getUTCMonth(),
            year: date.getUTCFullYear(),
            second: date.getUTCSeconds(),
            minute: date.getUTCMinutes(),
            hour: date.getUTCHours()
        }
    }

    saveMedia(mediaList.concat(media))
    response.json(media)
})

app.post('/api/queues', upload.fields([
    { name: 'media' },
    { name: 'thumbnail', maxCount: 1 }
  ]),
  async (request, response) => {
    const media = request.files.media
    const thumbFile = request.files.thumbnail?.[0]
    const body = request.body

    if (!media || !thumbFile || !body.title) {
        return response.status(400).json({ error: 'media files, thumbnail, or title missing' })
    }

    const thumbnail = `/uploads/thumbnails/${thumbFile.filename}`

    let mediaIds = []
    media.forEach(media => {
        mediaIds.push(media.id)
    });

    const queues = getQueues()
    const queue = {
        title: body.title,
        id: generateId(35),
        description: body.description || '',

        thumbnail: thumbnail,

        views: 0,

        media: mediaIds
    }

    saveMedia(queues.concat(queue))
    response.json(queue)
})

app.post('/api/tags', (request, response) => {
    const body = request.body

    if (!body.id || !body.title || !body.description) {
        return response.status(400).json({ error: 'tag id, title, or description missing' })
    }

    const tags = getTags()
    const tag = {
        id: body.id,
        title: body.title,
        description: body.description
    }

    saveTags(tags.concat(tag))
    response.json(tag)
})

app.put('/api/media/:id', (request, response) => {
    const id = request.params.id
    const body = request.body
    const mediaList = getMedia()

    const media = mediaList.find(media => media.id === id)

    if (media) {
        const updatedMedia = { ...media, title: body.title ?? media.title, description: body.description ?? media.description, thumbnail: body.thumbnail ?? media.thumbnail, views: body.views ?? media.views, likes: body.likes ?? media.likes  }
        const updatedMediaList = mediaList.map(v => v.id !== id ? v : updatedMedia)

        saveMedia(updatedMediaList)
        return response.json(updatedMediaList)
    }

    return response.status(404).json({ error: 'media not found' })
})

app.put('/api/queues/:id', (request, response) => {
    const id = request.params.id
    const body = request.body
    const queues = getQueues()

    const queue = queues.find(queue => queue.id === id)

    if (queue) {
        const updatedQueue = { ...queue, title: body.title ?? queue.title, description: body.description ?? queue.description, thumbnail: body.thumbnail ?? queue.thumbnail, views: body.views ?? queue.views, media: body.media ?? queue.media}
        const updatedQueues = queues.map(p => p.id !== id ? p : updatedQueue)

        saveQueues(updatedQueues)
        return response.json(updatedQueue)
    }

    return response.status(404).json({ error: 'queue not found' })
})

app.put('/api/tags/:id', (request, response) => {
    const id = request.params.id
    const body = request.body
    const tags = getTags()

    const tag = tags.find(tag => tag.id === id)

    if (tag) {
        const updatedTag = { ...tag, description: body.description ?? tag.description}
        const updatedTags = queues.map(t => t.id !== id ? t : updatedTag)

        saveQueues(updatedTags)
        return response.json(updatedTag)
    }

    return response.status(404).json({ error: 'queue not found' })
})

app.get('/view', (request, response) => {
    response.sendFile(path.join(__dirname, 'dist', 'index.html'))
})

app.get('/queue', (request, response) => {
    response.sendFile(path.join(__dirname, 'dist', 'index.html'))
})

app.get('/upload', (request, response) => {
    response.sendFile(path.join(__dirname, 'dist', 'index.html'))
})

const PORT = process.env.PORT || 3001
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
})
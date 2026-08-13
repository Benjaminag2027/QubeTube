import { useEffect, useState } from 'react'
import axios from 'axios'

const Upload = () => {
    const [file, setFile] = useState(null)
    const [thumbnail, setThumbnail] = useState(null)
    const [title, setTitle] = useState('')
    const [description, setDescription] = useState('')
    const [type, setType] = useState('')
    const [status, setStatus] = useState('')

    const handleUpload = async (event) => {
        event.preventDefault()
        if (!file || !title) {
            setStatus('Please choose a file and add a title.')
        return
        }

        const formData = new FormData()
        formData.append('media', file)
        formData.append('title', title)
        formData.append('description', description)
        formData.append('type', type)
        if (thumbnail) formData.append('thumbnail', thumbnail)

        try {
            const response = await axios.post(
                'http://localhost:3001/api/media/',
                formData,
                { headers: { 'Content-Type': 'multipart/form-data' } }
            )
            setStatus('Upload complete!')
            console.log('Saved media:', response.data)
        } catch (error) {
            console.error(error)
            setStatus('Upload failed.')
        }
    }

    return (
        <div>
            <h1>Upload a media</h1>
            <form onSubmit={handleUpload}>
                <div>
                    <label>
                        Title
                        <input
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            required
                        />
                    </label>
                </div>
                <div>
                    <label>
                        Description
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                        />
                    </label>
                </div>
                <div>
                    <label>
                        Video file
                        <input
                            type="file"
                            accept="media/*"
                            onChange={(e) => setFile(e.target.files?.[0] || null)}
                            required
                        />
                    </label>
                </div>
                <div>
                    <label>
                        Thumbnail
                        <input
                            type="radio"
                            onChange={(e) => setType('music')}
                            id='music'
                        />
                        <label htmlFor="music">Music</label>
                        <input
                            type="radio"
                            onChange={(e) => setType('video')}
                            id='video'
                        />
                        <label htmlFor="video">Video</label>
                    </label>
                </div>
                <div>
                    <label>
                        Thumbnail
                        <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => setThumbnail(e.target.files?.[0] || null)}
                        />
                    </label>
                </div>
                <button type="submit">Upload</button>
            </form>
            <p>{status}</p>
        </div>
    )
}

export default Upload
import { useEffect, useRef, useState } from 'react'
import axios from 'axios'

import Markdown from 'react-markdown'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faVolume, faVolumeLow, faVolumeXmark, faPlay, faPause, faExpand, faCompress, faThumbsUp, faThumbsDown } from '@fortawesome/free-solid-svg-icons'
import { fas } from '@fortawesome/free-solid-svg-icons'

import Slider from './components/Slider'

const MediaPlayer = () => {
    const [media, setMedia] = useState(null)
    const [queue, setQueue] = useState(null)
    const [mediaList, setMediaList] = useState([])

    const mediaRef = useRef(null)
    const containerRef = useRef(null)
    const [isFullscreen, setIsFullscreen] = useState(false)
    const [metadata, setMetadata] = useState(null)
    const [isPlaying, setIsPlaying] = useState(false)
    const [volume, setVolume] = useState(1)
    const [position, setPosition] = useState(0)
    
    const hasViewedRef = useRef(false)

    const id = new URLSearchParams(window.location.search).get('v')
    const list = new URLSearchParams(window.location.search).get('list')
    const index = new URLSearchParams(window.location.search).get('index')

    const months = ['Jan', 'Feb', 'Mar', 'April', 'May', 'June', 'July', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec']

    useEffect(() => {
        if (!id) return

        axios.get(`http://localhost:3001/api/media/${id}`)
        .then(response => setMedia(response.data))
        .catch(error => console.error(error))
    }, [])

    useEffect(() => {
        if (!list) return

        axios.get(`http://localhost:3001/api/queues/${list}`)
        .then(response => setQueue(response.data))
        .catch(error => console.error(error))
    }, [])

    useEffect(() => {
        if (!queue?.mediaList?.length) return

        Promise.all(
            queue.mediaList.map(id =>
            axios.get(`http://localhost:3001/api/media/${id}`)
            )
        )
        .then(results => setMediaList(results.map(r => r.data)))
        .catch(console.error)
    }, [queue?.mediaList])

    useEffect(() => {
        const handleFullscreenChange = () => {
            setIsFullscreen(document.fullscreenElement === containerRef.current)
        }

        document.addEventListener('fullscreenchange', handleFullscreenChange)
        return () => {
            document.removeEventListener('fullscreenchange', handleFullscreenChange)
        }
    }, [])

    useEffect(() => {
        if (!media) return
        if (hasViewedRef.current) return
        if (!metadata) return
        if (metadata.duration > 30) {
            if (position < 30) return
        }
        else {
            const dur = 0.75 * metadata.duration
            if (position < dur) return
        }

        hasViewedRef.current = true

        const updatedMedia = { 
            ...media, 
            views: media.views + 1 
        }
        setMedia(updatedMedia)
        
        axios.put(`http://localhost:3001/api/media/${id}`, updatedMedia) 
            .catch(console.error)

        if (!list || !index) return
        
        const updatedQueue = { 
            ...queue, 
            views: queue.views + 1 
        }
        setQueue(updatedQueue)

        axios.put(`http://localhost:3001/api/queues/${list}`, updatedQueue) 
            .catch(console.error)
    }, [position, media, id, queue, list])

    const handleLoadedMetadata = (event) => {
        const { mediaWidth, mediaHeight, duration } = event.currentTarget
        setMetadata({
            width: mediaWidth,
            height: mediaHeight,
            duration: duration
        })

        togglePlay()
    }

    const toggleFullscreen = async () => {
        const node = containerRef.current
        if (!node) return

        if (document.fullscreenElement) {
            await document.exitFullscreen()
        } else {
            await node.requestFullscreen()
        }
    }
    
    const togglePlay = () => {
        if (!mediaRef.current) return

        if (isPlaying) {
            mediaRef.current.pause()
        } else {
            mediaRef.current.play()
        }
        setIsPlaying(!isPlaying)
    }

    const handleVolumeChange = (event) => {
        const newVolume = parseFloat(event.target.value)
        if (!mediaRef.current) return

        mediaRef.current.volume = newVolume
        setVolume(newVolume)
    }

    const handleTimeUpdate = () => {
        if (mediaRef.current) {
            setPosition(mediaRef.current.currentTime)
        }
    }

    const handlePositionChange = (event) => {
        const newPosition = parseFloat(event.target.value)
        if (!mediaRef.current) return

        mediaRef.current.currentTime = newPosition
        setPosition(newPosition)
    }

    const handleMediaEnd = (event) => {
        if ((list && index) && (index < queue.mediaList.length )) {
            return window.location.href = `/watch?v=${queue.mediaList[index]}&list=${queue.id}&index=${parseInt(index)+1}`;
        }
    }

    const handleLikeChange = (isPositive) => {
        const updatedMedia = {
            ...media,
            likes: {
            ...media.likes,
            positive: isPositive ? media.likes.positive + 1 : media.likes.positive,
            negative: isPositive ? media.likes.negative : media.likes.negative + 1
            }
        }

        setMedia(updatedMedia)

        return axios.put(`http://localhost:3001/api/media/${id}`, updatedMedia)
            .catch(console.error)
    }

    const volumeIcon = (volume) => {
         if (volume > 0.5) {
            return <FontAwesomeIcon icon={faVolume} />
        }
        else if (volume > 0) {
            return <FontAwesomeIcon icon={faVolumeLow} />
        }
        else if (volume == 0) {
            return <FontAwesomeIcon icon={faVolumeXmark} />
        }
    }
    
    if (!media) return <div>Loading...</div>

    return (
        <div className='main'>
            <div className='player'>
                <div className='video' ref={containerRef}>
                {/* <media controls autoPlay autoFocus src={`http://localhost:3001${media.link}`} /> */}
                <video ref={mediaRef} onLoadedMetadata={handleLoadedMetadata} onTimeUpdate={handleTimeUpdate} onClick={togglePlay} onEnded={handleMediaEnd} src={`http://localhost:3001${media.link}`} />
                    <div className='controls'>
                        {metadata && (
                            <Slider className='position' min='0' max={metadata.duration} step='0.01' value={position} onChange={handlePositionChange} />
                        )}
                        <div className='left'>
                            <button className='play' onClick={togglePlay}>
                                {/* <svg id="Layer_1" data-name="Layer 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 102.25 124">
                                    <path d="M94.75,62c0,3.46-1.59,6.54-4.08,8.56l-1.67,1.11s-.02.01-.02.01l-63.56,42.38-1.67,1.11s-.02.01-.02.01c-1.56.84-3.34,1.32-5.23,1.32-6.08,0-11-4.92-11-11V18.5c0-6.08,4.92-11,11-11,1.89,0,3.67.48,5.23,1.32,0,0,.01,0,.02,0l1.67,1.11,63.56,42.38s.01,0,.02,0l1.67,1.11c2.49,2.02,4.08,5.1,4.08,8.56Z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="15"/>
                                </svg> */}
                                {isPlaying ?
                                    <FontAwesomeIcon icon={faPause} /> :
                                    <FontAwesomeIcon icon={faPlay} />
                                }
                            </button>
                            <div className='volume'>
                                <div className='iconWrapper'>
                                {
                                    volumeIcon(volume)
                                }
                                </div>

                                <Slider className='slider' min='0' max='1' step='0.01' value={volume} onChange={handleVolumeChange}/>
                            </div>
                            {metadata && (
                                <p className='time'>{Math.floor(position.toFixed(0) / 60)}:{(position.toFixed(0) % 60).toString().padStart(2,'0')} / {Math.floor(metadata.duration.toFixed(0) / 60)}:{(metadata.duration.toFixed(0) % 60).toString().padStart(2,'0')}</p>
                            )}
                        </div>
                        <div className='right'>
                            <button className='fullscreen' onClick={toggleFullscreen}>
                                {/* <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 207 207">
                                    <polygon transform={`rotate(${isFullscreen ? 180 : 0} 39.5 39.5)`} points="7.5 7.5 71.5 7.5 71.5 31.5 31.5 31.5 31.5 71.5 7.5 71.5 7.5 7.5" strokeLinecap="round" strokeLinejoin="round" strokeWidth="15" />
                                    <polygon transform={`rotate(${isFullscreen ? 180 : 0} 39.5 167.5)`} points="31.5 175.5 71.5 175.5 71.5 199.5 7.5 199.5 7.5 135.5 31.5 135.5 31.5 175.5" strokeLinecap="round" strokeLinejoin="round" strokeWidth="15" />
                                    <polygon transform={`rotate(${isFullscreen ? 180 : 0} 167.5 39.5)`} points="199.5 7.5 199.5 71.5 175.5 71.5 175.5 31.5 135.5 31.5 135.5 7.5 199.5 7.5" strokeLinecap="round" strokeLinejoin="round" strokeWidth="15" />
                                    <polygon transform={`rotate(${isFullscreen ? 180 : 0} 167.5 167.5)`} points="175.5 135.5 199.5 135.5 199.5 199.5 135.5 199.5 135.5 175.5 175.5 175.5 175.5 135.5" strokeLinecap="round" strokeLinejoin="round" strokeWidth="15" />
                                </svg> */}
                                {isFullscreen ? 
                                    <FontAwesomeIcon icon={faCompress} /> :
                                    <FontAwesomeIcon icon={faExpand} />
                                }
                            </button>
                        </div>
                    </div>
                </div>
                <h1>{media.title}</h1>
                <div className='topRow'>
                    <div className='channel'>
                        <a href=''>
                            <img className='icon' src='src/assets/logo.png' alt='Channel Icon' />
                        </a>
                        <div className='info'>
                            <a href='' className='name'>{}Channel Name</a>
                            <p className='subs'>{0} subscribers</p>
                        </div>
                        <button className='subscribe'>Subscribe</button>
                        {/* <div>
                        </div> */}
                    </div>
                    <div>
                        <div className='buttons'>
                            <button className='likes' onClick={() => handleLikeChange(true)}>
                                <FontAwesomeIcon icon={faThumbsUp} />
                                {/* <svg id='Layer_1' data-name='Layer 1' xmlns='http://www.w3.org/2000/svg' viewBox='0 0 149.15 170'>
                                    <path d='M37,69v96h-16c-8.83,0-16-7.16-16-16v-64c0-8.84,7.17-16,16-16h16Z' fill='none' stroke='#231f20' strokeLinecap='round' strokeLinejoin='round' strokeWidth='15'/>
                                    <path d='M144.15,85c0,1.33-.16,2.63-.47,3.87l-.12.44-.18.67-16.81,62.74-.21.78c-.02.09-.05.19-.08.28-1.95,6.26-7.64,10.87-14.46,11.22H37v-96l27.17-47.06,8.8-15.24c2.16-1.09,4.59-1.7,7.17-1.7,8.84,0,16,7.16,16,16,0,1.38-.17,2.72-.5,4l-11.79,44h44.3c8.83,0,16,7.16,16,16Z' fill='none' stroke='#231f20' strokeLinecap='round' strokeLinejoin='round' strokeWidth='15'/>
                                </svg> */}

                                {media.likes.positive}
                            </button>
                            <button className='dislikes' onClick={() => handleLikeChange(false)}>
                                <FontAwesomeIcon icon={faThumbsDown} />
                                {/* <svg id='Layer_1' data-name='Layer 1' xmlns='http://www.w3.org/2000/svg' viewBox='0 0 149.15 170'>
                                    <path d='M112.15,101V5h16c8.83,0,16,7.16,16,16v64c0,8.84-7.17,16-16,16h-16Z' fill='none' stroke='#231f20' strokeLinecap='round' strokeLinejoin='round' strokeWidth='15'/>
                                    <path d='M5,85c0-1.33.16-2.63.47-3.87l.12-.44.18-.67L22.58,17.28l.21-.78c.02-.09.05-.19.08-.28,1.95-6.26,7.64-10.87,14.46-11.22h74.82v96l-27.17,47.06-8.8,15.24c-2.16,1.09-4.59,1.7-7.17,1.7-8.84,0-16-7.16-16-16,0-1.38.17-2.72.5-4l11.79-44H21c-8.83,0-16-7.16-16-16Z' fill='none' stroke='#231f20' strokeLinecap='round' strokeLinejoin='round' strokeWidth='15'/>
                                </svg> */}
                                {media.likes.negative}
                            </button>
                        </div>
                    </div>
                </div>
                <div>
                    <p className='info'>{media.views} views {months[media.uploaded.month]} {media.uploaded.day}, {media.uploaded.year}</p>
                    <Markdown
                        components={{
                            a(props) {
                                const {href, node, children} = props
                                return <a href={href} target='_blank'>{children}</a>
                            }
                        }}
                    >{media.description}</Markdown>
                </div>
            </div>
            <div className='sidebar'>
                {(list && index && queue) ? 
                    <div className='queue'>
                        <p className='title'>{queue.title}</p>
                        <p className='mediaIndex'>{index} / {queue.mediaList.length}</p>
                        <div className='mediaList'>
                            {
                                mediaList.map(media => {
                                    return <a className='media' href={`/watch?v=${media.id}&list=${queue.id}&index=${queue.mediaList.indexOf(media.id)+1}`}>
                                        {queue.mediaList.indexOf(media.id)+1 == parseInt(index) ? 
                                            <FontAwesomeIcon icon={faPlay} /> : 
                                            <p>{queue.mediaList.indexOf(media.id)+1}</p>
                                        }
                                        <div className='info'>
                                            <img src={`http://localhost:3001${media.thumbnail}`} alt="" />
                                            <p>{media.title}</p>
                                        </div>
                                    </a>
                                })
                            }
                        </div>
                    </div> :
                    ''
                }
            </div>
        </div>
    )
}

export default MediaPlayer
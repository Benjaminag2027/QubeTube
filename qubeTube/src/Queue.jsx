import { useEffect, useState } from 'react'
import axios from 'axios'

import Markdown from 'react-markdown'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faPlay } from '@fortawesome/free-solid-svg-icons'
import { fas } from '@fortawesome/free-solid-svg-icons'
import utils from './utils'

const Queue = ({}) => {
    const [mediaList, setMediaList] = useState([])
    const [queue, setQueue] = useState(null)

    const [color, setColor] = useState('#ddd');
    const [bgColors, setBgColors] = useState({})

    const id = new URLSearchParams(window.location.search).get('list')

    useEffect(() => {
        if (!id) return

        axios.get(`http://localhost:3001/api/queues/${id}`)
            .then(response => setQueue(response.data))
            .catch(error => console.error(error))
    }, [id])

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
        if (!queue?.thumbnail) return;

        utils.getAverageColor(`http://localhost:3001${queue.thumbnail}`)
            .then(color => setColor(color))
            .catch(() => setColor('#ddd'));
    }, [queue?.thumbnail]);

    useEffect(() => {
        if (!mediaList.length) return

        mediaList.forEach((media) => {
            const src = `http://localhost:3001${media.thumbnail}`

            utils.getAverageColor(src).then((color) => {
                setBgColors(prev => ({ ...prev, [media.id]: color }))
            })
        })
    }, [mediaList])

    if (!queue) return

    return (
        <div className='queue'>
            <div className='info' style={{ '--color': color }}>
                <img className='thumbnail' src={`http://localhost:3001${queue.thumbnail}`} draggable='false'>
                </img>
                <a href={mediaList[0] ? `/watch?v=${mediaList[0].id}&list=${queue.id}&index=${1}` : ''}>
                    <FontAwesomeIcon icon={faPlay} /> Play all
                </a>
                <p>{queue.title}</p>
                <p>Queue: {mediaList.length} media | {queue.views} views</p>
                <Markdown
                    components={{
                        a(props) {
                            const {href, node, children} = props
                            return <a href={href} target='_blank'>{children}</a>
                        }
                    }}
                >{queue.description}</Markdown>
            </div>
            <div className='media'>
                {
                    mediaList.map(media => {
                        return <a key={media.id} className='media' style={{ '--color': bgColors[media.id] || '#ddd' }} href={`/watch?v=${media.id}&list=${queue.id}&index=${queue.media.indexOf(media.id)+1}`}>
                            <img src={`http://localhost:3001${media.thumbnail}`} alt="" />
                            <div className='info'>
                                <p>{media.title}</p>
                                <p>{media.views} views | {utils.dateAgo(media.uploaded)}</p>
                            </div>
                        </a>
                    })
                }
            </div>
        </div>
    )
}

export default Queue
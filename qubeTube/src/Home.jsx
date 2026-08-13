import { useEffect, useState } from 'react'
import axios from 'axios'

import MusicCard from './components/MusicCard'
import VideoCard from './components/VideoCard'

import utils from './utils'

const Home = ({}) => {
    const [cards, setCards] = useState([])
    const [bgColors, setBgColors] = useState({})

    const shuffle = (array) => {
        const copy = [...array]
        for (let i = copy.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1))
            ;[copy[i], copy[j]] = [copy[j], copy[i]]
        }
        return copy
    }

    useEffect(() => {
        Promise.all([
            axios.get('http://localhost:3001/api/media'),
            axios.get('http://localhost:3001/api/queues')
        ])
            .then(([mediaList, queues]) => {
            setCards(shuffle([...mediaList.data, ...queues.data]))
            })
            .catch(error => console.error(error))
    }, [])

    useEffect(() => {
        if (!cards.length) return

        cards.forEach((media) => {
        const src = `http://localhost:3001${media.thumbnail}`

        utils.getAverageColor(src).then((color) => {
            setBgColors(prev => ({ ...prev, [media.id]: color }))
        })
        })
    }, [cards])

    

    const setCard = (card) => {
        // if (card.id.length > 9) {
        //     return <a className='card' style={{ '--color': bgColors[card.id] || '#ddd' }} href={`/queue?list=${card.id}`} draggable='false'>
        //         <img className='thumbnail' src={`http://localhost:3001${card.thumbnail}`} draggable='false'></img>
        //         <p className='title'>{card.title}</p>
        //         <p>Playlist | {card.media.length} media | {card.views} views</p>
        //     </a>
        // }
        // else {
        //     return <a className='card' style={{ '--color': bgColors[card.id] || '#ddd' }} href={`/watch?v=${card.id}`} draggable='false'>
        //         <img className='thumbnail' src={`http://localhost:3001${card.thumbnail}`} draggable='false'></img>
        //         <div className='info'>
        //             {/* <a className='icon' href=''>
        //             <img src='src/assets/logo.png' alt='Channel Icon' />
        //             </a> */}
        //             <div>
        //                 <p className='title'>{card.title}</p>
        //                 {/* <a href='' className='name'>{}Channel Name</a> */}
        //                 <p>{card.views} views | {utils.dateAgo(card.uploaded)}</p>
        //             </div>
        //         </div>
        //     </a>
        // }

        switch (card.type) {
            case 'music':
                console.log("Music")
                return <MusicCard card={card} />
                break;

            case 'video':
                console.log("Video")
                return <VideoCard card={card} />
                break;
        
            default:
                break;
        }
    }

    return (
        <div className='cards'>
            {cards.map(card => (
            <div className='cardWrapper' key={card.id}>
                {setCard(card)}
            </div>
            ))}
        </div>
    )
}

export default Home
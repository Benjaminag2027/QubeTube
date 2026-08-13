import Record from "./Record"

import utils from "../utils"

const MusicCard = ({ card }) => {
    return (
        <a className='card music' href={`/view?m=${card.id}`}>
            <Record icon={`http://localhost:3001${card.thumbnail}`} />
            <img className="cover" src={`http://localhost:3001${card.thumbnail}`} alt="" />
            <p className='title'>{card.title}</p>
            <p>{card.views} listens | {utils.dateAgo(card.uploaded)}</p>
        </a>
    )
}

export default MusicCard
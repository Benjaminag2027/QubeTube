import utils from "../utils"

const VideoCard = ({ card }) => {
    return (
        <a className='card video' href={`/view?v=${card.id}`}>
            <img className="cover" src={`http://localhost:3001${card.thumbnail}`} alt="" />
            {/* <Record icon={`http://localhost:3001${card.thumbnail}`} /> */}
            <div className="info">
                <p className='title'>{card.title}</p>
                <p>{card.views} views | {utils.dateAgo(card.uploaded)}</p>
            </div>
        </a>
    )
}

export default VideoCard
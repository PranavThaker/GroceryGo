import { imageUrl } from '../utils/imageUrl';

// The user's photo, or the first letter of their name
function Avatar({ user, small }) {
    return (
        <span className={`avatar ${small ? 'avatar-small' : ''}`}>
            {user.photo ? <img src={imageUrl(user.photo)} alt="" /> : user.name?.charAt(0).toUpperCase()}
        </span>
    );
}

export default Avatar;

import { useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Avatar from './Avatar';
import Icon from './Icon';

const SIZE = 512;

// Crops the middle square and shrinks it, so a large camera photo still uploads quickly
const squareOf = async file => {
    const image = await createImageBitmap(file);
    const side = Math.min(image.width, image.height);
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = Math.min(side, SIZE);
    const context = canvas.getContext('2d');
    context.fillStyle = '#fff'; // JPEG has no transparency
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, canvas.width, canvas.height);
    return new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', .88));
};

// The profile picture: click it to choose another
function ProfilePhoto() {
    const { user, setUser } = useAuth();
    const toast = useToast();
    const [busy, setBusy] = useState(false);

    const run = async request => {
        setBusy(true);
        try {
            const data = await request();
            setUser(data.user);
            toast(data.message);
        } catch (error) {
            toast(error.message, true);
        } finally {
            setBusy(false);
        }
    };

    const choose = event => {
        const [file] = event.target.files;
        event.target.value = ''; // so the same file can be chosen again
        if (!file) return;
        run(async () => {
            const photo = await squareOf(file).catch(() => { throw new Error('Choose an image file'); });
            return api('/api/auth/photo', { method: 'PUT', file: photo });
        });
    };

    return (
        <div className="photo-picker">
            <label className="photo-drop" title="Change profile photo">
                <Avatar user={user} />
                <span className="photo-badge"><Icon name="camera" size={16} /></span>
                <input type="file" accept="image/*" aria-label="Change profile photo" disabled={busy} onChange={choose} />
            </label>
            {user.photo && (
                <button type="button" className="link-btn small" disabled={busy} onClick={() => run(() => api('/api/auth/photo', { method: 'DELETE' }))}>Remove photo</button>
            )}
        </div>
    );
}

export default ProfilePhoto;

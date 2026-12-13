import { useAuth } from '../context/AuthContext';
import { useShopLocation } from '../context/LocationContext';
import Icon from './Icon';

// Asks where to deliver: a saved address, the current location, or a city from the list
function LocationPicker() {
    const { user } = useAuth();
    const { pickerOpen, closePicker, warehouses, warehouse, choose, detect, detecting, notice, warehouseFor } = useShopLocation();
    if (!pickerOpen) return null;

    return (
        <div className="picker-back">
            <div className="picker" role="dialog" aria-modal="true" aria-labelledby="picker-title">
                <div className="row between">
                    <h2 id="picker-title" className="head"><Icon name="pin" size={24} />Where should we deliver?</h2>
                    <button type="button" className="icon-btn" aria-label="Close" onClick={closePicker}><Icon name="close" /></button>
                </div>
                <p className="muted">Products and stock depend on your city.</p>

                {user?.addresses?.map(address => {
                    const serving = warehouseFor(address.city);
                    return (
                        <button type="button" className="address-card choice" key={address._id} disabled={!serving} onClick={() => choose(serving, address._id)}>
                            <span className="badge">{address.label}</span>
                            <strong>{address.line1}, {address.line2}</strong>
                            <span className="small muted">{address.city} {address.pincode}{!serving && ' · We do not deliver here yet'}</span>
                        </button>
                    );
                })}

                <button type="button" className="btn btn-primary btn-block" onClick={() => detect(found => choose(found))} disabled={detecting}>
                    <Icon name="pin" size={18} />{detecting ? 'Finding your location...' : 'Use my current location'}
                </button>
                {notice && <p className="small" role="status">{notice}</p>}

                <p className="small muted" style={{ fontWeight: 600 }}>Or choose a city</p>
                <div className="row" style={{ gap: 8 }}>
                    {warehouses.map(item => (
                        <button type="button" key={item._id} className={`btn ${item._id === warehouse?._id ? 'btn-primary' : 'btn-ghost'}`} onClick={() => choose(item)}>{item.city}</button>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default LocationPicker;

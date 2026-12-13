// An address laid out the way it is written on a parcel
function AddressText({ address }) {
    return (
        <address className="address-text">
            <strong>{address.name}</strong>
            <span>{address.line1}</span>
            <span>{address.line2}</span>
            {address.landmark && <span>Near {address.landmark}</span>}
            <span>{address.city}, {address.state} {address.pincode}</span>
            <span>Mobile: +91 {address.phone}</span>
        </address>
    );
}

export default AddressText;

// A labelled drop-down for the filter rows. options: strings, or [value, label] pairs.
function Select({ label, value, onChange, options }) {
    return (
        <label className="field" style={{ flex: '1 1 150px' }}>{label}
            <select className="input" value={value} onChange={e => onChange(e.target.value)}>
                {options.map(option => {
                    const [key, text] = Array.isArray(option) ? option : [option, option];
                    return <option key={key} value={key}>{text}</option>;
                })}
            </select>
        </label>
    );
}

export default Select;

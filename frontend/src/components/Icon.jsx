const PATHS = {
    leaf: 'M19 3C12 3 6.5 7.5 5 14.5C4.5 17 4.8 19 5.5 20.5C7 21.2 9.2 21.5 11.5 21C18.5 19.5 21 12 21 5C21 4 20 3 19 3Z M5.5 20.5C8.5 17 12.5 13 17.5 8.5',
    basket: 'M3 10h18l-2 9H5z M8 10l3-6 M16 10l-3-6',
    arrow: 'M4 12h16 M14 6l6 6-6 6',
    back: 'M20 12H4 M10 6l-6 6 6 6',
    bolt: 'M13 3L4 14h7l-1 7 9-11h-7z',
    ret: 'M4 8h11a5 5 0 010 10H9 M8 4L4 8l4 4',
    shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z M8.5 12l2.5 2.5 4.5-4.5',
    search: 'M11 4a7 7 0 100 14 7 7 0 000-14z M20 20l-4-4',
    trash: 'M4 7h16 M9 7V4h6v3 M6 7l1 13h10l1-13',
    check: 'M12 3a9 9 0 100 18 9 9 0 000-18z M8 12l3 3 5-6',
    user: 'M12 4a4 4 0 100 8 4 4 0 000-8z M4 21c1-5 15-5 16 0',
    box: 'M3 8l9-5 9 5v8l-9 5-9-5z M3 8l9 5 9-5 M12 13v8',
    receipt: 'M6 3h12v18l-3-2-3 2-3-2-3 2z M9 8h6 M9 12h6',
    alert: 'M12 3a9 9 0 100 18 9 9 0 000-18z M12 7v6 M12 16.5v.5',
    mail: 'M3 6h18v12H3z M3 7l9 7 9-7',
    lock: 'M5 11h14v9H5z M8 11V8a4 4 0 018 0v3',
    close: 'M6 6l12 12 M18 6L6 18',
    share: 'M18 3a3 3 0 100 6 3 3 0 000-6z M6 9a3 3 0 100 6 3 3 0 000-6z M18 15a3 3 0 100 6 3 3 0 000-6z M8.5 10.5l7-3.5 M8.5 13.5l7 3.5',
    home: 'M3 11l9-8 9 8 M5 9.5V21h14V9.5 M10 21v-6h4v6',
    grid: 'M4 4h7v7H4z M13 4h7v7h-7z M4 13h7v7H4z M13 13h7v7h-7z',
    info: 'M12 3a9 9 0 100 18 9 9 0 000-18z M12 11v6 M12 7.5v.5',
    login: 'M14 4h5v16h-5 M3 12h11 M10 8l4 4-4 4',
    logout: 'M10 4H5v16h5 M10 12h11 M17 8l4 4-4 4',
    userPlus: 'M10 4a4 4 0 100 8 4 4 0 000-8z M3 21c1-5 13-5 14 0 M19 7v6 M16 10h6',
    plus: 'M12 5v14 M5 12h14',
    edit: 'M4 20h4L19 9l-4-4L4 16z M14 6l4 4',
    save: 'M5 4h11l3 3v13H5z M8 4v5h7V4 M8 20v-6h8v6',
    phone: 'M6 3h4l2 5-3 2a11 11 0 005 5l2-3 5 2v4c0 2-2 3-4 3C9 21 3 15 3 7c0-2 1-4 3-4z',
    camera: 'M4 8h3l2-3h6l2 3h3v11H4zM12 17a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z',
    pin: 'M12 21s7-6 7-12a7 7 0 10-14 0c0 6 7 12 7 12z M12 6.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5z',
    chart: 'M4 20V4 M4 20h16 M8 16v-5 M12 16V7 M16 16v-8',
    users: 'M9 5a3.5 3.5 0 100 7 3.5 3.5 0 000-7z M2 20c1-6 13-6 14 0 M17 5a3.5 3.5 0 010 7 M18 15c2 .5 3.500 2 4 5',
    truck: 'M3 6h11v10H3z M14 10h4l3 3v3h-7 M7 16a2 2 0 100 4 2 2 0 000-4z M17 16a2 2 0 100 4 2 2 0 000-4z',
    tag: 'M3 12V3h9l9 9-9 9z M7.5 7.5h.01',
    sparkle: 'M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z M19 15v4 M17 17h4',
    eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z M12 9a3 3 0 100 6 3 3 0 000-6z',
    filter: 'M3 5h18l-7 8v6l-4 2v-8z',
    carrot: 'M4 21c2-7 6-12 10-12s4 5 0 7z M14 9l2-5 M15 10l5-2 M9 14l2 2',
    apple: 'M12 8c-3-3-8-1-8 4s4 9 6 9c1 0 1-.5 2-.5s1 .5 2 .5c2 0 6-4 6-9s-5-7-8-4z M12 8c0-3 1-4 3-5',
    milk: 'M8 3h8v3l2 3v12H6V9l2-3z M6 13h12',
    cup: 'M6 7h12l-2 14H8z M5 7h14 M13 7l2-5h3',
    cookie: 'M12 3a9 9 0 109 9c-3 0-4-2-4-4-3 0-5-2-5-5z M8 10h.01 M10 15h.01 M15 14h.01',
    bread: 'M5 10c-3-1-2-6 3-6h8c5 0 6 5 3 6v10H5z M9 9l-1 3 M13 9l-1 3',
    wheat: 'M12 22V8 M12 8c-3 0-4-3-4-5 3 0 4 3 4 5z M12 8c3 0 4-3 4-5-3 0-4 3-4 5z M12 14c-3 0-5-2-5-5 3 0 5 2 5 5z M12 14c3 0 5-2 5-5-3 0-5 2-5 5z'
};

function Icon({ name, size = 20 }) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: 'none' }}>
            <path d={PATHS[name]} />
        </svg>
    );
}

export default Icon;

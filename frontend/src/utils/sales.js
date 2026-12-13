// Dates and grouping shared by the admin's order lists and sales figures

export const date = value => new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
export const money = value => `₹${Math.round(value).toLocaleString('en-IN')}`;
export const NO_CITY = 'No city';
export const cityOf = order => order.city || NO_CITY;
export const citiesOf = orders => [...new Set(orders.map(cityOf))].sort();

export const PERIODS = [['7', 'Last 7 days'], ['30', 'Last 30 days'], ['90', 'Last 90 days'], ['all', 'All time']];

export const startOfDay = value => {
    const day = new Date(value);
    day.setHours(0, 0, 0, 0);
    return day;
};

export const addDays = (value, count) => {
    const day = new Date(value);
    day.setDate(day.getDate() + count);
    return day;
};

// The first day of a period that ends today, or null for all time
export const periodStart = period => period === 'all' ? null : addDays(startOfDay(new Date()), 1 - Number(period));

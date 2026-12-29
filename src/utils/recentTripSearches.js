import dayjs from '../dayjs';

export const RECENT_TRIP_SEARCHES_STORAGE_KEY = 'RECENT_TRIP_SEARCHES';
export const MAX_RECENT_TRIP_SEARCHES = 5;

const GUEST_KEY = 'guest';
const PLACE_FIELDS = ['lat', 'lng', 'radio', 'name', 'id'];
const FILTER_FIELDS = [
    'hide_carpooleado',
    'allow_animals',
    'allow_smoking',
    'allow_kids'
];

function readStore() {
    try {
        const parsed = JSON.parse(
            localStorage.getItem(RECENT_TRIP_SEARCHES_STORAGE_KEY)
        );
        return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
        return {};
    }
}

function writeList(userId, list) {
    const store = readStore();
    const key = storeKey(userId);
    if (list.length) {
        store[key] = list;
    } else {
        delete store[key];
    }
    try {
        localStorage.setItem(
            RECENT_TRIP_SEARCHES_STORAGE_KEY,
            JSON.stringify(store)
        );
    } catch {
        // Storage full or blocked: recent searches are optional, searching must go on.
    }
}

function storeKey(userId) {
    return userId == null || userId === '' ? GUEST_KEY : String(userId);
}

function hasValue(value) {
    return value !== undefined && value !== null && value !== '';
}

function copyFields(source, target, fields) {
    fields.forEach((field) => {
        if (hasValue(source[field])) {
            target[field] = source[field];
        }
    });
}

/** Keep only what is needed to repeat the search; null when no place was picked. */
function toRecentSearch(params) {
    const search = { is_passenger: Boolean(params.is_passenger) };
    const places = ['origin', 'destination'].filter(
        (place) =>
            hasValue(params[`${place}_name`]) && hasValue(params[`${place}_lat`])
    );
    if (!places.length) {
        return null;
    }
    places.forEach((place) => {
        copyFields(
            params,
            search,
            PLACE_FIELDS.map((field) => `${place}_${field}`)
        );
    });
    copyFields(params, search, ['date', 'from_date', 'to_date']);
    copyFields(params, search, FILTER_FIELDS);
    return search;
}

/** Same route and role; dates and filters are updated instead of duplicated. */
export function recentTripSearchKey(search) {
    return [
        search.origin_id ?? search.origin_name ?? '',
        search.destination_id ?? search.destination_name ?? '',
        Boolean(search.is_passenger)
    ].join('|');
}

/** Dates already gone would always return an empty list, so they are left out. */
function withoutPastDates(search) {
    const today = dayjs().format('YYYY-MM-DD');
    const next = { ...search };
    if (next.date && next.date < today) {
        delete next.date;
    }
    if (next.to_date && next.to_date < today) {
        delete next.to_date;
        delete next.from_date;
    }
    if (next.from_date && next.from_date < today) {
        next.from_date = today;
    }
    return next;
}

export function loadRecentTripSearches(userId) {
    const list = readStore()[storeKey(userId)];
    return Array.isArray(list)
        ? list
            .filter((item) => item && typeof item === 'object')
            .map(withoutPastDates)
        : [];
}

export function saveRecentTripSearch(userId, params) {
    const search = toRecentSearch(params || {});
    if (search) {
        const key = recentTripSearchKey(search);
        const others = loadRecentTripSearches(userId).filter(
            (item) => recentTripSearchKey(item) !== key
        );
        writeList(
            userId,
            [search, ...others].slice(0, MAX_RECENT_TRIP_SEARCHES)
        );
    }
    return loadRecentTripSearches(userId);
}

export function removeRecentTripSearch(userId, search) {
    const key = recentTripSearchKey(search);
    writeList(
        userId,
        loadRecentTripSearches(userId).filter(
            (item) => recentTripSearchKey(item) !== key
        )
    );
    return loadRecentTripSearches(userId);
}

export function clearRecentTripSearches(userId) {
    writeList(userId, []);
    return [];
}

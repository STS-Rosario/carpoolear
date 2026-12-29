<template>
    <section
        v-if="searches.length"
        class="recent-searches"
        :class="{ 'recent-searches--mobile': isMobile }"
        data-testid="recent-searches"
    >
        <div class="recent-searches__header">
            <h3 class="recent-searches__title">
                {{ $t('tusUltimasBusquedas') }}
            </h3>
            <button
                type="button"
                class="recent-searches__clear"
                data-testid="recent-searches-clear"
                @click="$emit('clear')"
            >
                {{ $t('borrarTodasLasBusquedas') }}
            </button>
        </div>
        <ul class="recent-searches__list">
            <li
                v-for="item in items"
                :key="item.key"
                class="recent-searches__item"
            >
                <button
                    type="button"
                    class="recent-searches__go"
                    data-testid="recent-search"
                    @click="$emit('select', item.search)"
                >
                    <i
                        class="fa"
                        :class="item.search.is_passenger ? 'fa-user' : 'fa-car'"
                        aria-hidden="true"
                    ></i>
                    <span class="sr-only">{{ item.role }}</span>
                    <span class="recent-searches__route">{{ item.route }}</span>
                    <span v-if="item.date" class="recent-searches__date">
                        {{ item.date }}
                    </span>
                </button>
                <button
                    type="button"
                    class="recent-searches__remove"
                    data-testid="recent-search-remove"
                    :aria-label="$t('borrarBusqueda', { ruta: item.route })"
                    @click="$emit('remove', item.search)"
                >
                    <i class="fa fa-times" aria-hidden="true"></i>
                </button>
            </li>
        </ul>
    </section>
</template>

<script>
import dayjs from '../../dayjs';
import { recentTripSearchKey } from '../../utils/recentTripSearches.js';

const MOBILE_LIMIT = 3;

export default {
    name: 'recent-trip-searches',
    props: {
        searches: {
            type: Array,
            default: () => []
        },
        isMobile: {
            type: Boolean,
            default: false
        }
    },
    emits: ['select', 'remove', 'clear'],
    computed: {
        items() {
            const visible = this.isMobile
                ? this.searches.slice(0, MOBILE_LIMIT)
                : this.searches;
            return visible.map((search) => ({
                key: recentTripSearchKey(search),
                search,
                role: search.is_passenger
                    ? this.$t('buscoPasajeros')
                    : this.$t('buscoConductor'),
                route: `${search.origin_name || this.$t('cualquierOrigen')} → ${
                    search.destination_name || this.$t('cualquierDestino')
                }`,
                date: this.dateLabel(search)
            }));
        }
    },
    methods: {
        formatDate(date) {
            const locale = this.$i18n.locale === 'en' ? 'en' : 'es';
            return dayjs(date).locale(locale).format('ddd D MMM');
        },
        dateLabel(search) {
            if (search.date) {
                return this.formatDate(search.date);
            }
            if (search.from_date && search.to_date) {
                return `${this.formatDate(search.from_date)} - ${this.formatDate(
                    search.to_date
                )}`;
            }
            if (search.from_date) {
                return `${this.$t('desde')} ${this.formatDate(search.from_date)}`;
            }
            if (search.to_date) {
                return `${this.$t('hasta')} ${this.formatDate(search.to_date)}`;
            }
            return '';
        }
    }
};
</script>

<style scoped>
.recent-searches {
    margin-top: 0.875rem;
    padding-top: 0.875rem;
    border-top: 1px solid #e7e5e1;
}

.recent-searches__header {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 1rem;
    margin-bottom: 0.5rem;
}

.recent-searches__title {
    margin: 0;
    color: var(--ds-text-primary);
    font-size: 1rem;
    font-weight: var(--ds-font-weight-bold);
    line-height: 1.3;
}

.recent-searches__clear {
    flex-shrink: 0;
    padding: 0.25rem 0;
    border: 0;
    background: transparent;
    color: var(--ds-action);
    font-size: 0.875rem;
    text-decoration: underline;
}

.recent-searches__list {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin: 0;
    padding: 0;
    list-style: none;
}

.recent-searches__item {
    display: inline-flex;
    align-items: center;
    max-width: 100%;
    border: 1px solid #cfcfcf;
    border-radius: 999px;
    background: #f7f7f7;
}

.recent-searches__go {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    min-width: 0;
    padding: 0.4rem 0.25rem 0.4rem 0.8rem;
    border: 0;
    background: transparent;
    color: var(--ds-text-primary);
    font-size: 0.875rem;
    text-align: left;
}

.recent-searches__go .fa {
    flex: 0 0 1.125rem;
    color: var(--ds-action);
    text-align: center;
}

.recent-searches__go:hover .recent-searches__route {
    text-decoration: underline;
}

.recent-searches__route {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.recent-searches__date {
    flex-shrink: 0;
    color: var(--ds-text-muted);
    white-space: nowrap;
}

.recent-searches__remove {
    flex-shrink: 0;
    padding: 0.4rem 0.7rem 0.4rem 0.4rem;
    border: 0;
    background: transparent;
    color: var(--ds-text-muted);
}

.recent-searches button {
    cursor: pointer;
}

.recent-searches button:focus-visible {
    outline: none;
    border-radius: 999px;
    box-shadow: var(--ds-focus-ring);
}

.recent-searches--mobile {
    margin: 0 0 1.5rem;
    padding: 0;
    border: 0;
}

/* Keep "clear" and "remove" reachable next to the fixed feedback tab */
.recent-searches--mobile .recent-searches__header,
.recent-searches--mobile .recent-searches__list {
    padding-right: 1.75rem;
}

.recent-searches--mobile .recent-searches__list {
    flex-direction: column;
    flex-wrap: nowrap;
    gap: 0;
    border-radius: 12px;
    background: var(--ds-neutral-bg);
}

.recent-searches--mobile .recent-searches__item {
    display: flex;
    border: 0;
    border-radius: 0;
    background: transparent;
}

.recent-searches--mobile .recent-searches__item + .recent-searches__item {
    border-top: 1px solid #e7e5e1;
}

.recent-searches--mobile .recent-searches__go {
    flex: 1;
    padding: 0.75rem 0 0.75rem 0.75rem;
    font-size: 1rem;
}

.recent-searches--mobile .recent-searches__remove {
    padding: 0.75rem 1rem;
}
</style>

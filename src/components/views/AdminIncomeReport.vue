<template>
    <AdminLayout>
        <div class="admin-income-report container">
            <div class="row">
                <div class="col-md-22 col-md-offset-1">
                    <h2>{{ $t('adminIrTitulo') }}</h2>
                    <p class="ir-intro">{{ $t('adminIrIntro') }}</p>

                    <form class="ir-filters" :aria-label="$t('adminIrFiltros')" @submit.prevent>
                        <AppField label-for="ir-filter-from" :label="$t('adminIrDesde')">
                            <input
                                id="ir-filter-from"
                                type="date"
                                :value="filters.from"
                                @change="onDateChange('from', $event.target.value)"
                            />
                        </AppField>
                        <AppField label-for="ir-filter-to" :label="$t('adminIrHasta')">
                            <input
                                id="ir-filter-to"
                                type="date"
                                :value="filters.to"
                                @change="onDateChange('to', $event.target.value)"
                            />
                        </AppField>
                        <div class="ir-presets">
                            <AppButton
                                type="button"
                                variant="secondary"
                                size="sm"
                                data-testid="ir-preset-this-month"
                                @click="applyPreset('this_month')"
                            >
                                {{ $t('adminIrPresetEsteMes') }}
                            </AppButton>
                            <AppButton
                                type="button"
                                variant="secondary"
                                size="sm"
                                data-testid="ir-preset-last-month"
                                @click="applyPreset('last_month')"
                            >
                                {{ $t('adminIrPresetMesPasado') }}
                            </AppButton>
                        </div>
                    </form>

                    <div v-if="loading" class="alert alert-info" data-testid="ir-loading">
                        {{ $t('adminIrCargando') }}
                    </div>
                    <div v-else-if="loadError" class="alert alert-danger ir-error" data-testid="ir-error">
                        <span>{{ $t('adminIrErrorCarga') }}</span>
                        <AppButton variant="secondary" size="sm" @click="fetchReport">
                            {{ $t('adminIrReintentar') }}
                        </AppButton>
                    </div>
                    <div v-else-if="isEmpty" class="alert alert-warning" data-testid="ir-empty">
                        {{ $t('adminIrSinDatos') }}
                    </div>
                    <table v-else class="table table-striped ir-table" data-testid="ir-table">
                        <thead>
                            <tr>
                                <th scope="col">{{ $t('adminIrColumnLine') }}</th>
                                <th scope="col" class="text-right">{{ $t('adminIrColumnCount') }}</th>
                                <th scope="col" class="text-right">{{ $t('adminIrColumnAmount') }}</th>
                                <th scope="col">{{ $t('adminIrColumnNote') }}</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr
                                v-for="row in lines"
                                :key="row.line"
                                :class="{ 'ir-row-total': isTotalRow(row.line) }"
                            >
                                <td>{{ lineLabel(row.line) }}</td>
                                <td class="text-right">{{ formatCount(row.item_count) }}</td>
                                <td class="text-right">{{ formatAmountArs(row.amount_ars) }}</td>
                                <td>{{ row.note }}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </AdminLayout>
</template>

<script>
import AdminLayout from '../layouts/AdminLayout.vue';
import AppButton from '../ui/AppButton.vue';
import AppField from '../ui/AppField.vue';
import { AdminApi } from '../../services/api';
import {
    incomeReportFiltersFromQuery,
    incomeReportFiltersToQuery,
    incomeReportPresetRanges
} from '../../utils/incomeReportFilters';

const TOTAL_LINE_PREFIX = 'TOTAL_';

export default {
    name: 'admin-income-report',
    components: {
        AdminLayout,
        AppButton,
        AppField
    },
    data() {
        return {
            filters: incomeReportFiltersFromQuery(this.$route.query),
            report: null,
            loading: false,
            loadError: false
        };
    },
    computed: {
        lines() {
            return (this.report && this.report.lines) || [];
        },
        isEmpty() {
            return this.lines.length === 0;
        }
    },
    watch: {
        '$route.query'(query) {
            if (this.$route.path !== this.routePath) {
                return;
            }
            this.filters = incomeReportFiltersFromQuery(query);
            this.fetchReport();
        }
    },
    created() {
        this.routePath = this.$route.path;
    },
    mounted() {
        this.adminApi = new AdminApi();
        this.fetchReport();
    },
    methods: {
        onDateChange(field, value) {
            const next = { ...this.filters, [field]: value };
            this.filters = next;
            this.$router.replace({ query: incomeReportFiltersToQuery(next) });
        },
        applyPreset(preset) {
            const next = incomeReportPresetRanges(preset);
            this.filters = next;
            this.$router.replace({ query: incomeReportFiltersToQuery(next) });
        },
        async fetchReport() {
            this.loading = true;
            this.loadError = false;
            try {
                this.report = await this.adminApi.getIncomeReport({ ...this.filters });
            } catch (error) {
                this.report = null;
                this.loadError = true;
            } finally {
                this.loading = false;
            }
        },
        lineLabel(line) {
            const key = `adminIrLine_${line}`;
            return this.$te(key) ? this.$t(key) : line;
        },
        isTotalRow(line) {
            return line.startsWith(TOTAL_LINE_PREFIX);
        },
        formatCount(itemCount) {
            return itemCount == null ? '—' : String(itemCount);
        },
        formatAmountArs(amountArs) {
            return new Intl.NumberFormat('es-AR', {
                minimumFractionDigits: 0,
                maximumFractionDigits: 2
            }).format(amountArs);
        }
    }
};
</script>

<style scoped>
.ir-intro {
    margin-bottom: 1rem;
}
.ir-filters {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
    align-items: flex-end;
    margin-bottom: 1rem;
}
.ir-presets {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
}
.ir-error {
    display: flex;
    align-items: center;
    gap: 0.75rem;
}
.ir-row-total {
    font-weight: 600;
}
</style>
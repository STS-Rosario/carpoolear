<template>
    <AdminLayout>
        <div class="admin-manual-verification-completions-report container">
            <div class="row">
                <div class="col-md-22 col-md-offset-1">
                    <h2>{{ $t('adminMvcrTitulo') }}</h2>
                    <p class="mvcr-intro">{{ $t('adminMvcrIntro') }}</p>

                    <form class="mvcr-filters" :aria-label="$t('adminMvcrFiltros')" @submit.prevent>
                        <AppField label-for="mvcr-filter-from" :label="$t('adminMvcrDesde')">
                            <input
                                id="mvcr-filter-from"
                                type="date"
                                :value="filters.from"
                                @change="onDateChange('from', $event.target.value)"
                            />
                        </AppField>
                        <AppField label-for="mvcr-filter-to" :label="$t('adminMvcrHasta')">
                            <input
                                id="mvcr-filter-to"
                                type="date"
                                :value="filters.to"
                                @change="onDateChange('to', $event.target.value)"
                            />
                        </AppField>
                        <div class="mvcr-presets">
                            <AppButton
                                type="button"
                                variant="secondary"
                                size="sm"
                                data-testid="mvcr-preset-this-month"
                                @click="applyPreset('this_month')"
                            >
                                {{ $t('adminMvcrPresetEsteMes') }}
                            </AppButton>
                            <AppButton
                                type="button"
                                variant="secondary"
                                size="sm"
                                data-testid="mvcr-preset-last-month"
                                @click="applyPreset('last_month')"
                            >
                                {{ $t('adminMvcrPresetMesPasado') }}
                            </AppButton>
                        </div>
                    </form>

                    <div v-if="loading" class="alert alert-info" data-testid="mvcr-loading">
                        {{ $t('adminMvcrCargando') }}
                    </div>
                    <div v-else-if="loadError" class="alert alert-danger mvcr-error" data-testid="mvcr-error">
                        <span>{{ $t('adminMvcrErrorCarga') }}</span>
                        <AppButton variant="secondary" size="sm" @click="fetchReport">
                            {{ $t('adminMvcrReintentar') }}
                        </AppButton>
                    </div>
                    <div v-else-if="isEmpty" class="alert alert-warning" data-testid="mvcr-empty">
                        {{ $t('adminMvcrSinDatos') }}
                    </div>
                    <table v-else class="table table-striped mvcr-table" data-testid="mvcr-table">
                        <thead>
                            <tr>
                                <th scope="col">{{ $t('adminMvcrColumnAdmin') }}</th>
                                <th scope="col" class="text-right">{{ $t('adminMvcrColumnCount') }}</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr
                                v-for="(row, index) in rows"
                                :key="row.admin_id == null ? `total-${index}` : row.admin_id"
                                :class="{ 'mvcr-row-total': row.admin_id == null }"
                            >
                                <td>{{ row.admin_name }}</td>
                                <td class="text-right">{{ row.verifications_completed }}</td>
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
    manualVerificationCompletionsFiltersFromQuery,
    manualVerificationCompletionsFiltersToQuery,
    manualVerificationCompletionsPresetRanges
} from '../../utils/manualVerificationCompletionsReportFilters';

export default {
    name: 'admin-manual-verification-completions-report',
    components: {
        AdminLayout,
        AppButton,
        AppField
    },
    data() {
        return {
            filters: manualVerificationCompletionsFiltersFromQuery(this.$route.query),
            report: null,
            loading: false,
            loadError: false
        };
    },
    computed: {
        rows() {
            return (this.report && this.report.rows) || [];
        },
        isEmpty() {
            return this.rows.length === 0;
        }
    },
    watch: {
        '$route.query'(query) {
            if (this.$route.path !== this.routePath) {
                return;
            }
            this.filters = manualVerificationCompletionsFiltersFromQuery(query);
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
            this.$router.replace({ query: manualVerificationCompletionsFiltersToQuery(next) });
        },
        applyPreset(preset) {
            const next = manualVerificationCompletionsPresetRanges(preset);
            this.filters = next;
            this.$router.replace({ query: manualVerificationCompletionsFiltersToQuery(next) });
        },
        async fetchReport() {
            this.loading = true;
            this.loadError = false;
            try {
                this.report = await this.adminApi.getManualVerificationCompletionsReport({ ...this.filters });
            } catch (error) {
                this.report = null;
                this.loadError = true;
            } finally {
                this.loading = false;
            }
        }
    }
};
</script>

<style scoped>
.mvcr-intro {
    margin-bottom: 1rem;
}
.mvcr-filters {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
    align-items: flex-end;
    margin-bottom: 1rem;
}
.mvcr-presets {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
}
.mvcr-error {
    display: flex;
    align-items: center;
    gap: 0.75rem;
}
.mvcr-row-total {
    font-weight: 600;
}
</style>
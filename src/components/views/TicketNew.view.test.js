import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const viewPath = path.resolve(__dirname, 'TicketNew.vue');
const source = fs.readFileSync(viewPath, 'utf8');

describe('TicketNew view', () => {
    it('prefills subject from the ticket-new route query', () => {
        expect(source).toContain('setSubjectFromUrl');
        expect(source).toContain('this.$route.query.subject');
    });

    it('uses shared ticket type options with account recovery default', () => {
        expect(source).toContain("from '../../utils/supportTicketTypeOptions'");
        expect(source).toContain('DEFAULT_USER_TICKET_TYPE');
        expect(source).toContain('USER_TICKET_TYPE_OPTIONS');
        expect(source).toContain('USER_TICKET_TYPE_VALUES');
    });

    it('appends support info to ticket messages', () => {
        expect(source).toContain("from '../../utils/supportInfo'");
        expect(source).toContain('appendSupportInfoToMessage');
        expect(source).toContain('fetchSupportInfoSnapshot');
    });

    it('blocks ticket creation when the user message is empty', () => {
        expect(source).toContain('isEmptyUserTicketMessage');
        expect(source).toMatch(/if\s*\(\s*isEmptyUserTicketMessage\(markdown\)\s*\)/);
        expect(source).toContain("this.$t('errorTicketMensajeRequerido')");
    });

    it('shows a detailed placeholder in the ticket message editor', () => {
        expect(source).toContain('editorOptionsWithPlaceholder');
        expect(source).toContain("this.$t('mensajeTicketPlaceholder')");
    });

    it('renders trip block via initial value and prepares cursor on load', () => {
        expect(source).toContain('prefillMessage');
        expect(source).toContain('editorInitialValue');
        expect(source).toContain('buildPrefilledTicketEditorMarkdown');
        expect(source).toMatch(/:initial-value="editorInitialValue"/);
        expect(source).toContain(':key="createEditorKey"');
        expect(source).toContain('mountCreateEditor');
        expect(source).toContain('@load="onCreateEditorLoad"');
        expect(source).toContain('focusPrefilledTicketEditorAtStart');
    });

    it('tags created tickets as coming from the help desk form', () => {
        expect(source).toContain("from '../../utils/supportTicketSources'");
        expect(source).toContain('TICKET_SOURCE_WEB_FORM');
        expect(source).toMatch(/source:\s*TICKET_SOURCE_WEB_FORM/);
    });
});

describe('TicketNew page card', () => {
    it('uses account settings layout without a layout page title so the in-card heading is used', () => {
        expect(source).toContain('AccountSettingsLayout');
        expect(source).not.toContain('page-title-key="soporte"');
    });

    it('wraps content in a white card with Mesa de ayuda as page title', () => {
        expect(source).toContain('ticket-new-page__card');
        expect(source).toContain('ticket-new-page__heading');
        expect(source).toMatch(
            /ticket-new-page__card[\s\S]*ticket-new-page__heading[\s\S]*\$t\('soporte'\)/
        );
        expect(source).not.toContain('panel panel-default');
        expect(source).not.toContain('panel-heading');
    });
});

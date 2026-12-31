import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const viewPath = path.resolve(__dirname, 'UpdateProfile.vue');
const i18nPath = path.resolve(__dirname, '../../language/i18n.js');
const viewSource = fs
    .readFileSync(viewPath, 'utf8')
    .replace(/\r\n/g, '\n');
const i18nSource = fs
    .readFileSync(i18nPath, 'utf8')
    .replace(/\r\n/g, '\n');

describe('UpdateProfile missing patente routing', () => {
    it('redirects missing patente guidance to the Autos settings section', () => {
        expect(viewSource).toContain("name: 'profile_cars'");
        expect(viewSource).toContain("$t('autosGestionarEnConfiguracion')");
        expect(viewSource).not.toContain('user-cars-block');
    });

    it('does not call a missing scrollToMissingRouteField helper on mount', () => {
        expect(viewSource).not.toContain('scrollToMissingRouteField');
    });
});

describe('UpdateProfile save error feedback', () => {
    it('shows backend validation errors in an alert and snackbar', () => {
        expect(viewSource).toContain('getApiErrorMessage');
        expect(viewSource).toContain('profile-save-error');
        expect(viewSource).toContain('fa-exclamation-triangle');
        expect(viewSource).toContain("dialogs.message(message, {\n                        duration: 10,\n                        estado: 'error'\n                    })");
    });
});

describe('UpdateProfile draft isolation', () => {
    it('keeps form edits in a local clone instead of mutating the auth store', () => {
        expect(viewSource).toContain('cloneProfileUser');
        expect(viewSource).not.toMatch(/this\.user\s*=\s*this\.userData;/);
    });
});

describe('UpdateProfile name editing', () => {
    it('locks the name field when identity is validated', () => {
        expect(viewSource).toContain('isNameLockedByValidation');
        expect(viewSource).toContain(':disabled="isNameLockedByValidation"');
        expect(viewSource).toContain('identity_validated');
        expect(viewSource).toContain('identity_validated_at');
    });

    it('includes name in the profile save payload when identity is not validated', () => {
        expect(viewSource).toContain('isNameLockedByValidation');
        expect(viewSource).toContain("data['name'] = this.user.name");
    });

    it('shows support contact hint when name is locked', () => {
        expect(viewSource).toContain('nameInputTitle');
        expect(viewSource).toContain('nombreValidadoContacteSoporte');
    });
});

describe('UpdateProfile impersonation guardrails', () => {
    it('no longer includes password change UI in the profile editor', () => {
        expect(viewSource).not.toContain('changeShowPassword');
        expect(viewSource).not.toContain('showChangePassword');
        expect(viewSource).not.toContain("{{ $t('cambiarPassword') }}");
        expect(viewSource).not.toContain('this.pass.password');
    });
});

describe('UpdateProfile email notifications setting', () => {
    it('keeps the setting in code but hides it behind an explicit flag', () => {
        expect(viewSource).toContain("$t('notificacionesPorCorreo')");
        expect(viewSource).toContain('showProfileEmailNotificationsSetting');
        expect(viewSource).toContain('v-if="showProfileEmailNotificationsSetting"');
    });
});

describe('UpdateProfile desktop identity layout', () => {
    it('places avatar beside the top info alert and identity fields', () => {
        expect(viewSource).toContain('profile-top-row');
        expect(viewSource).toContain('profile-top-content');
        expect(viewSource).toContain('profile-top-alert');
        expect(viewSource).toContain('profile-identity-fields');
        expect(viewSource).toContain('profile_image-inline');
        expect(viewSource).not.toContain('col-sm-push-16');
    });
});

describe('UpdateProfile incomplete welcome modal', () => {
    it('shows welcome copy in a modal instead of the top info banner', () => {
        expect(viewSource).toContain('incompleteProfileWelcomeModal');
        expect(viewSource).toContain('maybeOpenIncompleteProfileWelcomeModal');
        expect(viewSource).toContain('isProfileIncompleteForWelcome');
        expect(viewSource).toContain("{{ $t('bienvenidoACarpoolear') }}");
        expect(viewSource).not.toMatch(
            /update-profile-page__heading[\s\S]*alert-icon[\s\S]*bienvenidoACarpoolear/
        );
    });

    it('uses foto real de perfil copy key in the welcome modal', () => {
        expect(viewSource).toContain("$t('imagenPerfil')");
        expect(i18nSource).toContain("imagenPerfil: 'foto real de perfil'");
    });

    it('structures the welcome modal with title, panel checklist and primary CTA', () => {
        expect(viewSource).toContain("{{ $t('completaPerfilModalTitulo') }}");
        expect(viewSource).toContain('incomplete-profile-welcome-modal__panel');
        expect(viewSource).toContain(
            'incomplete-profile-welcome-modal__checklist'
        );
        expect(viewSource).toContain('profileWelcomeMissingImage');
        expect(viewSource).toContain('profileWelcomeMissingDescription');
        expect(viewSource).toContain("{{ $t('completaPerfilModalCta') }}");
        expect(viewSource).toContain('variant="primary"');
        expect(viewSource).not.toMatch(
            /incompleteProfileWelcomeModal[\s\S]*\$t\('editarPerfil'\)/
        );
        expect(viewSource).not.toContain('incomplete-profile-welcome-modal__outro');
        expect(viewSource).not.toMatch(
            /incompleteProfileWelcomeModal[\s\S]*\$t\('comenzarViajar'\)/
        );
    });
});

describe('UpdateProfile page card', () => {
    it('wraps content in a card with the page title inside', () => {
        expect(viewSource).toContain('update-profile-page__card');
        expect(viewSource).toContain('update-profile-page__heading');
        expect(viewSource).toMatch(
            /update-profile-page__card[\s\S]*update-profile-page__heading[\s\S]*\$t\('editarPerfil'\)/
        );
    });
});

describe('UpdateProfile public data checkbox', () => {
    it('keeps the datos públicos checkbox label', () => {
        expect(viewSource).toContain('update-profile-datos-publicos');
        expect(viewSource).toContain("$t('datosVisiblesCheck')");
    });
});

describe('UpdateProfile Club Carpoolear visibility', () => {
    it('shows membership visibility checkbox with join link for non-members', () => {
        expect(viewSource).toContain('update-profile-club-carpoolear');
        expect(viewSource).toContain('show_club_carpoolear_membership');
        expect(viewSource).toContain('isClubCarpoolearMember');
        expect(viewSource).toContain("$t('mostrarMiembroClubCarpoolear')");
        expect(viewSource).toContain("name: 'donate'");
        expect(viewSource).toContain("$t('quieroSumarmeClubCarpoolear')");
    });
});

describe('UpdateProfile document type', () => {
    it('lets the user choose DNI or passport before entering the number', () => {
        expect(viewSource).toContain('AppSegmentToggle');
        expect(viewSource).toContain("$t('tipoDocumento')");
        expect(viewSource).toContain('v-model="documentType"');
        expect(viewSource).toContain('documentTypeOptions');
        expect(viewSource).toContain("$t('pasaporte')");
        expect(viewSource).toContain("$t('doc')");
    });

    it('formats and validates the number using the selected document type', () => {
        expect(viewSource).toContain('inferDocumentType');
        expect(viewSource).toContain('type: this.documentType');
        expect(viewSource).toContain('DOCUMENT_TYPE_PASSPORT');
        expect(viewSource).toContain('DOCUMENT_TYPE_DNI');
    });

    it('uses tel plus mask for DNI and uppercase text input for passport', () => {
        expect(viewSource).toContain(':type="documentIdInputType"');
        expect(viewSource).toContain('documentIdInputClass');
        expect(viewSource).toMatch(
            /documentIdInputType\(\)[\s\S]*DOCUMENT_TYPE_PASSPORT[\s\S]*'text'/
        );
        expect(viewSource).toContain('app-input--document-id-passport');
    });

    it('keeps document type labels in i18n for all locales', () => {
        expect(i18nSource).toMatch(/tipoDocumento:\s*'Tipo de documento'/);
        expect(i18nSource).toMatch(/tipoDocumento:\s*'Document type'/);
        expect(i18nSource).toMatch(/pasaporte:\s*'Pasaporte'/);
        expect(i18nSource).toMatch(/pasaporte:\s*'Passport'/);
    });
});

describe('UpdateProfile document field description', () => {
    it('keeps the document verification copy on the number field', () => {
        expect(viewSource).toMatch(
            /id="input-dni"[\s\S]*?\$t\('incentivoDoc'\)/
        );
    });

    it('does not append doc type and travel-time suffix to the description', () => {
        const documentDescription = viewSource.match(
            /id="input-dni"[\s\S]*?<span class="description">([\s\S]*?)<\/span>/
        )?.[1];

        expect(documentDescription).toBeDefined();
        expect(documentDescription).not.toContain("$t('doc')");
        expect(documentDescription).not.toContain("$t('momentoViajar')");
    });

    it('keeps document hint copy in i18n for all locales', () => {
        expect(i18nSource).toMatch(
            /numeroDniOPasaporte:\s*'Número de DNI o Pasaporte'/
        );
        expect(i18nSource).toMatch(
            /numeroDniOPasaporte:\s*'DNI or passport number'/
        );
    });
});

describe('UpdateProfile delete account entry point', () => {
    it('opens the delete modal from the route query instead of an inline button', () => {
        expect(viewSource).toContain('DELETE_ACCOUNT_QUERY');
        expect(viewSource).toContain('openDeleteAccountModalFromRoute');
        expect(viewSource).toContain("query.action'(action)");
        expect(viewSource).not.toContain('delete-account-container');
    });

    it('requires a second confirmation step before deleting the account', () => {
        expect(viewSource).toContain('showDeleteAccountConfirmation');
        expect(viewSource).toContain('promptDeleteAccountConfirmation');
        expect(viewSource).toContain('cancelDeleteAccountConfirmation');
        expect(viewSource).toContain('confirmarEliminarCuentaMensaje');
        expect(viewSource).toMatch(
            /promptDeleteAccountConfirmation[\s\S]*confirmarEliminarCuentaMensaje[\s\S]*@click="deleteAccount"/
        );
    });
});

describe('UpdateProfile unanswered messages limit', () => {
    it('shows the limit field read-only and omits it from the save payload', () => {
        expect(viewSource).toContain('input-unaswered_messages_limit');
        expect(viewSource).toMatch(
            /input-unaswered_messages_limit[\s\S]*:disabled="true"/
        );
        expect(viewSource).not.toMatch(
            /allowedProfileUpdateKeys[\s\S]*'unaswered_messages_limit'/
        );
    });
});

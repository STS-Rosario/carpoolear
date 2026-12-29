import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const viewPath = path.resolve(__dirname, 'ConversationChat.vue');
const viewSource = fs.readFileSync(viewPath, 'utf8');

describe('ConversationChat i18n', () => {
    it('uses global i18n for day separators and editor placeholder', () => {
        expect(viewSource).toContain('globalTranslate');
        expect(viewSource).toContain('i18n.global.t');
        expect(viewSource).not.toContain('this.$t.bind(this)');
    });
});

describe('ConversationChat.vue user ratings', () => {
    it('shows other participant ratings to the right of the user name on desktop', () => {
        expect(viewSource).toContain('UserRatingsCounts');
        expect(viewSource).toContain('conversation_user_header_title_row');
        expect(viewSource).toContain('otherUserRatings');
        expect(viewSource).toMatch(
            /conversation_user_header_title_row[\s\S]*UserRatingsCounts/s
        );
    });

    it('keeps última conexión in the header row beside ratings on desktop', () => {
        expect(viewSource).toContain('conversation_user_header_meta');
        expect(viewSource).toMatch(
            /conversation_user_header_meta[\s\S]*UserRatingsCounts[\s\S]*chat_last_connection/s
        );
        expect(viewSource).not.toMatch(
            /<CoordinateTrip>[\s\S]*?<p[^>]*class="chat_last_connection"/s
        );
    });

    it('resolves other participant ratings from conversation users via shared helper', () => {
        expect(viewSource).toContain('getOtherParticipantRatings');
        expect(viewSource).toContain('setHeaderRatings');
    });

    it('supports trip group chat header with participants and mute toggle', () => {
        expect(viewSource).toContain('ConversationParticipants');
        expect(viewSource).toContain('groupChatMuteNotifications');
        expect(viewSource).toContain(':isGroupChat="isGroupChat"');
    });

    it('renders group chat participants from conversation users instead of private driver header', () => {
        expect(viewSource).toMatch(
            /isGroupChat[\s\S]*ConversationParticipants[\s\S]*conversation\.users/s
        );
        expect(viewSource).toMatch(
            /v-if="isGroupChat"[\s\S]*groupChatTitle/s
        );
    });

    it('keeps Toast UI markdown composer for sending messages', () => {
        expect(viewSource).toContain('ToastUiEditor');
        expect(viewSource).toContain('messageEditor');
        expect(viewSource).toContain(":aria-label=\"$t('enviarMensaje')\"");
        expect(viewSource).toContain("invoke('getMarkdown')");
        expect(viewSource).toContain("['bold', 'italic', 'strike']");
        expect(viewSource).toContain('message-composer-editor');
    });

    it('renders day separators between message groups', () => {
        expect(viewSource).toContain('buildMessagesWithDaySeparators');
        expect(viewSource).toContain('messagesWithDaySeparators');
        expect(viewSource).toContain('message-day-separator');
    });

    it('links group chat header to the trip when trip id is present', () => {
        expect(viewSource).toContain('verDetalleViaje');
        expect(viewSource).toMatch(
            /isGroupChat[\s\S]*verDetalleViaje[\s\S]*trip/s
        );
    });

    it('links the private chat participant name to their profile', () => {
        expect(viewSource).toContain('otherUserProfileRoute');
        expect(viewSource).toMatch(
            /<h2>[\s\S]*?<router-link[\s\S]*?:to="otherUserProfileRoute"[\s\S]*?conversation\.title[\s\S]*?<\/router-link>[\s\S]*?<\/h2>/
        );
        expect(viewSource).toContain('getOtherParticipant');
        expect(viewSource).toMatch(
            /otherUserProfileRoute[\s\S]*name:\s*'profile'/
        );
    });

    it('shows a closed banner and hides the composer for closed chats', () => {
        expect(viewSource).toContain('chatCerrado');
        expect(viewSource).toContain('isConversationClosed');
        expect(viewSource).toMatch(
            /conversation-chat-closed[\s\S]*chatCerrado/s
        );
        expect(viewSource).toMatch(
            /message-composer[^>]*v-if="!isConversationClosed"/
        );
        expect(viewSource).toMatch(
            /sendMessage\(\)[\s\S]*isConversationClosed[\s\S]*return;/
        );
    });

    it('marks the closed banner with a status role (not alert)', () => {
        expect(viewSource).toMatch(
            /conversation-chat-closed"\s+role="status"/
        );
        expect(viewSource).not.toMatch(
            /conversation-chat-closed"\s+role="alert"/
        );
    });

    it('only clears the composer after a successful send (preserves text on error)', () => {
        expect(viewSource).toMatch(
            /\.then\(\(\)\s*=>\s*\{[\s\S]*editorKey \+= 1[\s\S]*\}\)\s*\.catch/s
        );
        expect(viewSource).not.toMatch(/\.finally\([\s\S]*editorKey \+= 1/);
    });
});

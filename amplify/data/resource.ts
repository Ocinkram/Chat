import { type ClientSchema, a, defineData } from "@aws-amplify/backend";

const ConversationType = a.enum(["DIRECT", "GROUP"]);
const MessageType = a.enum(["TEXT", "IMAGE", "FILE", "SYSTEM"]);

const schema = a.schema({
    // =========================
    // USER (Cognito linked)
    // =========================
    User: a.model({
        id: a.id().required(), // Cognito sub

        username: a.string().required(),
        email: a.string(),
        lastSeenAt: a.datetime(),
    })
        .authorization((allow) => [
            allow.authenticated(),
        ]),

    // =========================
    // CONVERSATION
    // =========================
    Conversation: a
        .model({
            type: ConversationType,

            name: a.string(),
            avatarUrl: a.string(),

            createdBy: a.id().required(),

            lastMessageText: a.string(),
            lastMessageAt: a.datetime(),
            lastMessageSenderId: a.id(),

            // For direct conversations only
            // Example: user1#user2
            directKey: a.string(),
        })
        .secondaryIndexes((index) => [
            index("directKey")
                .queryField("conversationByDirectKey"),
        ])
        .authorization((allow) => [
            allow.authenticated(),
        ]),

    // =========================
    // PARTICIPANTS (M2M JOIN TABLE)
    // =========================
    ConversationParticipant: a.model({
        conversationId: a.id().required(),
        userId: a.id().required(),

        role: a.enum(["OWNER", "ADMIN", "MEMBER"]),

        status: a.enum([
            "ACTIVE",
            "LEFT",
            "REMOVED",
        ]),

        inboxState: a.enum([
            "INBOX",
            "ARCHIVED",
            "SPAM",
            "DELETED",
        ]),

        joinedAt: a.datetime(),

        lastReadAt: a.datetime(),
        lastReadMessageId: a.id(),

        unreadCount: a.integer(),
        peerMetadata: a.json()
    })
        .identifier(["conversationId", "userId"])
        .secondaryIndexes((index) => [
            index("conversationId")
                .sortKeys(["lastReadAt"])
                .queryField("participantsByConversation"),
            index("userId")
                .sortKeys(["status"])
                .queryField("participantsByUserId"),
            index("userId")
                .sortKeys(["inboxState"])
                .queryField("participantsByUserInbox"),
        ])
        .authorization((allow) => [
            allow.authenticated(),
        ]),

    // =========================
    // MESSAGES (append-only log)
    // =========================
    Message: a.model({
        conversationId: a.id().required(),
        senderId: a.id().required(),

        type: MessageType,
        content: a.string(),

        createdAt: a.datetime(),

        editedAt: a.datetime(),
        deletedAt: a.datetime(),

        replyToMessageId: a.id(),
    })
        .secondaryIndexes((index) => [
            index("conversationId")
                .sortKeys(["createdAt"])
                .queryField("messagesByConversation"),
        ])
        .authorization((allow) => [
            allow.authenticated(),
        ]),

    // =========================
    // ATTACHMENTS (S3 refs)
    // =========================
    MessageAttachment: a.model({
        messageId: a.id().required(),

        storageKey: a.string().required(),
        fileName: a.string(),
        mimeType: a.string(),
        size: a.integer(),
    })
        .authorization((allow) => [
            allow.authenticated(),
        ]),

    // =========================
    // REACTIONS
    // =========================
    MessageReaction: a.model({
        messageId: a.id().required(),
        userId: a.id().required(),

        emoji: a.string().required(),
    })
        .identifier(["messageId", "userId", "emoji"])
        .authorization((allow) => [
            allow.authenticated(),
        ]),

    // =========================
    // READ RECEIPTS
    // =========================
    MessageRead: a.model({
        messageId: a.id().required(),
        userId: a.id().required(),

        readAt: a.datetime(),
    })
        .identifier(["messageId", "userId"])
        .authorization((allow) => [
            allow.authenticated(),
        ]),
});

export type Schema = ClientSchema<typeof schema>;

export const data = defineData({
    schema,
    authorizationModes: {
        defaultAuthorizationMode: "userPool",
    },
});
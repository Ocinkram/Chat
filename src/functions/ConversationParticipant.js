import { generateClient } from "aws-amplify/data";

export const createConversationParticipant = async ({
    conversationId,
    userId,
    role,
    peerMetadata
}) => {

    const client = generateClient();

    const now = new Date().toISOString();

    const { data, errors } =
        await client.models.ConversationParticipant.create({
            conversationId,
            userId,
            role,
            joinedAt: now,
            lastReadAt: now,
            unreadCount: 0,
            status: "ACTIVE",
            inboxState: "INBOX",
            peerMetadata
        });

    if (errors?.length) {
        throw new Error(errors.map((e) => e.message).join(", "));
    }

    return data;
};

export const getConversationParticipant = async ({
    conversationId,
    userId,
}) => {
    const client = generateClient();

    const { data, errors } =
        await client.models.ConversationParticipant.get({
            conversationId,
            userId,
        });

    if (errors?.length) {
        throw new Error(errors.map((e) => e.message).join(", "));
    }

    return data;
};

export const getParticipantsByUserStatus = async ({
    userId,
    status = "ACTIVE",
}) => {
    const client = generateClient();

    const { data, errors } =
        await client.models.ConversationParticipant.participantsByUserId({
            userId,
            status: status ? { eq: status } : undefined,
        });

    if (errors?.length) {
        throw new Error(errors.map((e) => e.message).join(", "));
    }

    return data ?? [];
};

export const getParticipantsByUserInbox = async ({
    userId,
    inboxState,
}) => {
    const client = generateClient();

    const { data, errors } =
        await client.models.ConversationParticipant.participantsByUserInbox({
            userId,
            inboxState: inboxState ? { eq: inboxState } : undefined,
        });

    if (errors?.length) {
        throw new Error(errors.map((e) => e.message).join(", "));
    }

    return data ?? [];
};

// export const getParticipantsByConversation = async (conversationId) => {
//     const client = generateClient();

//     if (!conversationId) return [];

//     const { data, errors } =
//         await client.models.ConversationParticipant.participantsByConversation({
//             conversationId,
//         });

//     if (errors?.length) {
//         throw new Error(errors.map((e) => e.message).join(", "));
//     }

//     return data ?? [];
// };

export const getParticipantsByConversation = async (conversationId) => {
    const client = generateClient();

    if (!conversationId) return [];

    const { data, errors } =
        await client.models.ConversationParticipant.participantsByConversation({
            conversationId,
        });

    if (errors?.length) {
        throw new Error(errors.map((e) => e.message).join(", "));
    }

    return data ?? [];
};
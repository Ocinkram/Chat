import { generateClient } from "aws-amplify/data";


export const createConversation = async ({
    type,
    name,
    avatarUrl,
    createdBy,
    directKey
}) => {
    const client = generateClient();

    const result = await client.models.Conversation.create({
        type,
        name,
        avatarUrl,
        createdBy,
        lastMessageText: null,
        lastMessageAt: null,
        lastMessageSenderId: null,
        directKey,
    });

    return result.data;
};

export const getConversationByDirectKey = async (directKey) => {
    const client = generateClient();

    const { data, errors } =
        await client.models.Conversation.conversationByDirectKey({
            directKey,
        });

    if (errors?.length) {
        throw new Error(errors.map((e) => e.message).join(", "));
    }

    return data?.[0] ?? null;
};



export const getConversationsByIds = async (ids = []) => {
    const client = generateClient();

    if (!ids.length) return [];

    const { data, errors } =
        await client.models.Conversation.batchGet({
            ids,
        });

    if (errors?.length) {
        throw new Error(errors.map(e => e.message).join(", "));
    }

    return data ?? [];
};


export const subscribeToConversationParticipantCreated = (
    userId,
    onParticipantCreated
) => {
    const client = generateClient();

    return client.models.ConversationParticipant.onCreate({
        filter: {
            userId: {
                eq: userId,
            },
        },
    }).subscribe({
        next: (participant) => {
            console.log("I was added to a conversation:", participant);

            onParticipantCreated?.(participant);
        },
        error: console.error,
    });
};
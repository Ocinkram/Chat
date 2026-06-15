import { generateClient } from "aws-amplify/data";


export const createMessage = async ({
    conversationId,
    senderId,
    type = "TEXT",
    content,
    replyToMessageId,
}) => {
    const client = generateClient();

    const now = new Date().toISOString();

    const { data, errors } =
        await client.models.Message.create({
            conversationId,
            senderId,
            type,
            content,
            createdAt: now,
            replyToMessageId,
        });

    if (errors?.length) {
        throw new Error(errors.map(e => e.message).join(", "));
    }

    return data;
};


export const getMessagesByConversation = async (conversationId) => {
    const client = generateClient();

    const { data, errors } =
        await client.models.Message.messagesByConversation({
            conversationId,
            sortDirection: "ASC",
        });

    if (errors?.length) {
        throw new Error(errors.map(e => e.message).join(", "));
    }

    return data ?? [];
};

export const subscribeToMessageCreated = (
    conversationId,
    onMessageCreated
) => {
    const client = generateClient();

    return client.models.Message.onCreate({
        filter: {
            conversationId: {
                eq: conversationId,
            },
        },
    }).subscribe({
        next: (message) => {
            console.log("New message:", message);

            onMessageCreated?.(message);
        },
        error: console.error,
    });
};

export const subscribeToMessageUpdated = (
    conversationId,
    onMessageUpdated
) => {
    const client = generateClient();

    return client.models.Message.onUpdate({
        filter: {
            conversationId: {
                eq: conversationId,
            },
        },
    }).subscribe({
        next: (message) => {
            onMessageUpdated?.(message);
        },
        error: console.error,
    });
};

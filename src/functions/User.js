import { generateClient } from "aws-amplify/data";
import { fetchUserAttributes } from "aws-amplify/auth";


export async function ensureUser() {

    const client = generateClient();

    const attributes = await fetchUserAttributes();

    const userId = attributes.sub; // Cognito user ID
    const email = attributes.email;

    if (!userId) throw new Error("No Cognito user sub found");

    // 1. check if user exists
    const existing = await client.models.User.get({
        id: userId,
    });

    // 2. if already exists → do nothing
    if (existing.data) {
        return existing.data;
    }

    // 3. otherwise create user in DB
    const newUser = await client.models.User.create({
        id: userId,
        username: email ?? "unknown",
        email: email ?? null,
        lastSeenAt: new Date().toISOString(),
    });

    return newUser.data;
}

export const updateUser = async (input) => {
    const client = generateClient();

    return await client.models.User.update(input);
};

export const subscribeToUser = (userId, callback) => {
    const client = generateClient();


    const sub = client.models.User.observeQuery({
        filter: { id: { eq: userId } },
    }).subscribe({
        next: ({ items }) => {
            callback(items?.[0] ?? null);
        },
        error: (err) => console.error(err),
    });

    return sub;
};



export const searchUsers = async (query) => {
    const client = generateClient();
    const result = await client.models.User.list({
        filter: {
            username: {
                contains: query,
            },
        },
    });

    return result.data;
};


export const getUserById = async (userId) => {
    const client = generateClient();

    if (!userId) return null;

    const { data, errors } =
        await client.models.User.get({
            id: userId,
        });

    if (errors?.length) {
        throw new Error(errors.map((e) => e.message).join(", "));
    }

    return data;
};
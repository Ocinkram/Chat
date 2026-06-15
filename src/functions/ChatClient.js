import { generateClient } from "aws-amplify/data";

export const getChatClient = () => {
    const client = generateClient()

    return client
}
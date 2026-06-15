import { useEffect, useState } from "react";
import { searchUsers } from "../functions/User";

export const useUserSearch = (query) => {
    const [results, setResults] = useState([]);

    useEffect(() => {
        if (!query) {
            setResults([]);
            return;
        }

        const timeout = setTimeout(async () => {
            const res = await searchUsers(query);
            setResults(res);
        }, 300);

        return () => clearTimeout(timeout);
    }, [query]);

    return results;
};
import { Button } from "@aws-amplify/ui-react";
import { Box, Divider, Stack, TextField, Typography } from "@mui/material";
import { useContext, useEffect, useState } from "react";
import { ensureUser, getUserById, searchUsers, subscribeToUser } from "../functions/User";
import SettingsIcon from '@mui/icons-material/Settings';
import { UpdateProfile } from './modals/UpdateProfile'
import { UserContext } from "../context/UserContext";
import { ModalContext } from "../context/ModalContext";
import { useUserSearch } from "../hooks/UserHook"
import { createConversation, getConversationByDirectKey, getConversationsByIds, subscribeToConversationParticipantCreated } from "../functions/Conversation";
import { createConversationParticipant, getConversationParticipant, getParticipantsByConversation, getParticipantsByUserStatus } from "../functions/ConversationParticipant";
import { useNavigate, useSearchParams } from "react-router-dom";
import { createMessage, getMessagesByConversation, subscribeToMessageCreated, subscribeToMessageUpdated } from "../functions/Message";

export const IndexComponents = ({ signOut, user }) => {

    const { userInfo, setUserInfo } = useContext(UserContext);

    const createUser = async () => {
        if (!user) return
        const data = await ensureUser()
        setUserInfo(data)
    }

    useEffect(() => {
        createUser()
    }, [user])

    useEffect(() => {
        if (!userInfo?.id) return;

        const sub = subscribeToUser(userInfo?.id, (updatedUser) => {
            setUserInfo(updatedUser);
        });

        return () => sub.unsubscribe();
    }, [userInfo?.id]);


    if (!userInfo?.id) {
        return <>Loading.....</>
    }

    return (
        <Box
            sx={{
                display: "flex",
                height: "100vh",
                overflow: "hidden",
                bgcolor: "#f5f5f5",
            }}
        >
            <LeftSidebar userInfo={userInfo} />
            <MainPanel />
        </Box>
    );
}

const LeftSidebar = ({ userInfo }) => {
    const { modalUpdateProfile, setModalUpdateProfile } = useContext(ModalContext)

    const toggleUpdateProfileDialog = () => {
        setModalUpdateProfile(prev => !prev)
    }
    return (
        <Stack
            sx={{
                width: 320,
                borderRight: "1px solid #e0e0e0",
                bgcolor: "#fff",
                height: "100%",
            }}
        >
            <Box sx={{ display: 'flex', gap: 2, p: 2 }}>
                <Stack>
                    <Typography>{userInfo?.username}</Typography>
                    <Typography>{userInfo?.email}</Typography>
                </Stack>
                <SettingsIcon onClick={() => toggleUpdateProfileDialog()} />
            </Box>
            <Divider />
            <UserSearch />
            <ConversationList />
            {modalUpdateProfile && <UpdateProfile toggleUpdateProfileDialog={toggleUpdateProfileDialog} />}
        </Stack>
    )
}

export const UserSearch = () => {
    const { userInfo, setUserInfo } = useContext(UserContext);

    const [query, setQuery] = useState("");
    const [loader, setLoader] = useState(false)
    const results = useUserSearch(query);

    const handleClickUser = async (userId) => {
        if (loader) return
        setLoader(true)
        const type = "DIRECT"
        const createdBy = userInfo.id
        const directKey = [userId, userInfo.id].sort().join('#')
        const user = await getUserById(userId)
        const otherUserMetadata = JSON.stringify(user)
        const yourUserMetadata = JSON.stringify(userInfo)
        const res = await createConversation({ type, createdBy, directKey })
        await Promise.all([
            createConversationParticipant({ conversationId: res.id, userId: userInfo.id, role: "OWNER", peerMetadata: otherUserMetadata }),
            createConversationParticipant({ conversationId: res.id, userId, role: "MEMBER", peerMetadata: yourUserMetadata }),
        ])
        setLoader(false)
    }

    return (
        <Box
            sx={{
                width: "100%",
                maxWidth: 400,
                display: "flex",
                flexDirection: "column",
                gap: 2,
                p: 2,
            }}
        >
            {/* Search Input */}
            <TextField
                fullWidth
                label="Search users"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
            />

            {/* Results */}
            <Stack spacing={1}>
                {results?.length === 0 && query && (
                    <Typography>No users found</Typography>
                )}

                {results?.map((user) => (
                    <Box
                        onClick={() => handleClickUser(user.id)}
                        key={user.id}
                        sx={{
                            border: "1px solid lightgray",
                            p: 1,
                        }}
                    >
                        <Typography>{user.username}</Typography>
                        <Typography sx={{ fontSize: 12 }}>
                            {user.email}
                        </Typography>
                    </Box>
                ))}
            </Stack>
        </Box>
    );
};

const ConversationList = () => {
    const { userInfo } = useContext(UserContext);
    const nav = useNavigate();

    const [conversationList, setConversationList] = useState([]);
    const [loading, setLoading] = useState(true);

    const mergeUnique = (prev, incoming) => {
        const map = new Map();

        [...prev, ...incoming].forEach((item) => {
            map.set(item.conversationId, item);
        });

        return Array.from(map.values());
    };

    const getConversations = async () => {
        setLoading(true);

        const res = await getParticipantsByUserStatus({
            userId: userInfo.id,
        });

        setConversationList((prev) => mergeUnique(prev, res));
        setLoading(false);
    };

    useEffect(() => {
        const subscription = subscribeToConversationParticipantCreated(
            userInfo?.id,
            (participant) => {
                setConversationList((prev) => [...prev, participant]);
            }
        );

        return () => {
            subscription.unsubscribe();
        };
    }, [])


    useEffect(() => {
        if (!userInfo?.id) return;

        getConversations();

    }, [userInfo?.id]);

    if (loading) return <>Loading...</>;

    return (
        <Stack sx={{ gap: 1 }}>
            {conversationList.map((item) => {
                let meta = {};

                try {
                    meta =
                        typeof item.peerMetadata === "string"
                            ? JSON.parse(item.peerMetadata)
                            : item.peerMetadata;
                } catch { }

                return (
                    <Box
                        key={`${item.conversationId}-${item.userId}`}
                        onClick={() =>
                            nav(`?chatId=${item.conversationId}`)
                        }
                        sx={{ border: "1px solid lightgray", p: 1 }}
                    >
                        <Typography>{meta?.username}</Typography>
                        <Typography>{meta?.email}</Typography>
                    </Box>
                );
            })}
        </Stack>
    );
};

//////////////////////////////////////////////////////////////

const MainPanel = () => {
    const [params] = useSearchParams();
    const chatId = params.get("chatId");

    const [participants, setParticipants] = useState([])

    const fetchParticipants = async () => {
        const res = await getParticipantsByConversation(chatId)
        setParticipants(res)
    }

    useEffect(() => {
        fetchParticipants()
    }, [chatId])

    return (
        <Stack sx={{ width: '100%' }} >
            <Header participants={participants} />
            <Messages />
            <ComposeMessage />
        </Stack>
    )
}

const Header = ({ participants }) => {
    const { userInfo, setUserInfo } = useContext(UserContext);
    const youParticipant = participants.find((item) => item.userId === userInfo.id)
    const peerMetadata = (() => {
        try {
            return JSON.parse(youParticipant?.peerMetadata)
        } catch {
            return null
        }
    })()

    return (
        <Box sx={{ display: 'flex', p: 2 }} >
            <Stack sx={{ border: '1px solid lightgray', p: 1, width: '100%' }}>
                <Typography>{peerMetadata?.username}</Typography>
                <Typography>{peerMetadata?.email}</Typography>
            </Stack>

        </Box>
    )
}

const Messages = () => {
    const [params] = useSearchParams();
    const chatId = params.get("chatId");

    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchMessages = async () => {
        if (!chatId) return;

        setLoading(true);

        const list = await getMessagesByConversation(chatId);

        setMessages(list);
        setLoading(false);
    };

    useEffect(() => {
        fetchMessages();
    }, [chatId]);


    useEffect(() => {
        const createdSub = subscribeToMessageCreated(
         chatId,
            (message) => {
                setMessages((prev) => [...prev, message]);
            }
        );

        const updatedSub = subscribeToMessageUpdated(
            chatId,
            (updated) => {
                setMessages((prev) =>
                    prev.map((msg) =>
                        msg.id === updated.id ? updated : msg
                    )
                );
            }
        );

        return () => {
            createdSub.unsubscribe();
            updatedSub.unsubscribe();
        };
    }, [chatId]);

    if (loading) return <Stack sx={{ flex: 1 }}>Loading...</Stack>;

    return (
        <Stack sx={{ gap: 1, flex: 1, p: 2 }}>
            {messages.map((item) => (
                <Box key={item.id} sx={{ border: "1px solid lightgray", p: 1 }}>
                    <Typography>{item.content}</Typography>
                </Box>
            ))}
        </Stack>
    );
};

const ComposeMessage = () => {

    const [params] = useSearchParams();
    const chatId = params.get("chatId");
    const { userInfo, setUserInfo } = useContext(UserContext);

    const [message, setMessage] = useState("")

    const sendMessage = async () => {
        const res = await createMessage({ conversationId: chatId, content: message, senderId: userInfo.id })
        setMessage("")
    }

    return (
        <Box sx={{ display: 'flex', gap: 1, p: 2 }}>
            <TextField fullWidth value={message} onChange={(e) => setMessage(e.target.value)} />
            <Button onClick={sendMessage}>Send</Button>
        </Box>
    )
}



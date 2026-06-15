import React, { useContext, useEffect, useState } from "react";
import {
    Dialog,
    DialogContent,
    Box,
    TextField,
    Button,
    Typography,
} from "@mui/material";
import { updateUser } from "../../functions/User";
import { UserContext } from "../../context/UserContext";
import LogoutIcon from "@mui/icons-material/Logout";
import { signOut } from "aws-amplify/auth";

export const UpdateProfile = ({ toggleUpdateProfileDialog }) => {

    const { userInfo } = useContext(UserContext);

    const [form, setForm] = useState({
        id: userInfo.id,
        username: userInfo.username,
    });

    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value,
        });
    };

    const handleSave = async () => {
        setLoading(true);
        const data = await updateUser(form);
        toggleUpdateProfileDialog()
    };

    return (
        <Dialog open onClose={toggleUpdateProfileDialog} fullWidth>
            <DialogContent>
                <Box
                    sx={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 2,
                        border: "1px solid",
                        padding: 2,
                    }}
                >
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography>
                            Update Profile
                        </Typography>
                        <LogoutIcon onClick={signOut} />
                    </Box>

                    <TextField
                        name="username"
                        label="Username"
                        value={form.username}
                        onChange={handleChange}
                        fullWidth
                    />

                    <Box sx={{ display: "flex", gap: 1 }}>
                        <Button
                            variant="outlined"
                            fullWidth
                            onClick={handleSave}
                            disabled={loading}
                        >
                            Save
                        </Button>

                        <Button
                            variant="outlined"
                            fullWidth
                            onClick={toggleUpdateProfileDialog}
                        >
                            Close
                        </Button>
                    </Box>
                </Box>
            </DialogContent>
        </Dialog>
    );
};
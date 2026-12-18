import { createAsyncThunk } from "@reduxjs/toolkit";
import { deleteUser, getUserByUsername, getUsers, updateUser } from "../../api/userApi";

// Acciones asincrónicas
/* Obtine información del usuario */
export const getUserByUsernameAsync = createAsyncThunk(
    "user/fetchByUsername",
    async (username , { rejectWithValue }) => {
        try {
            const response = await getUserByUsername(username);
            return response;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    },
);

/* Obtine información de los usuarios */
export const getUsersAsync = createAsyncThunk(
    "user/fetchAll",
    async (_, { rejectWithValue }) => {
        try {
            const response = await getUsers();
            return response;
        } catch (error) {
            return rejectWithValue(error);
        }
    },
);

/* Actualiza la información del usuario */
export const updateUserAsync = createAsyncThunk(
    "user/update",
    async (updatedUser , { rejectWithValue }) => {
        try {
            const response = await updateUser(updatedUser);
            return response;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    },
);

/* Elimina un usuario por su id */
export const deleteUserAsync = createAsyncThunk(
    "user/delete",
    async (id , { rejectWithValue }) => {
        try {
            const response = await deleteUser(id);
            return response;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    },
);
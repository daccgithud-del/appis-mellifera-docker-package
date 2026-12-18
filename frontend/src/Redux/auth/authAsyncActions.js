import { createAsyncThunk } from "@reduxjs/toolkit";
import { activateAccount, forgotPassword, login, reestablishPassword, register } from "../../api/authApi";

// Acciones asincrónicas para realizar operaciones de autenticación
/* Accion de ingreso de usuario */
export const loginAsync = createAsyncThunk(
    "auth/login",
    async ({ username, password }, { rejectWithValue }) => {
        try {
            const response = await login({ username, password });
            localStorage.setItem("token", response.token);
            localStorage.setItem("refreshToken", response.refreshToken);
            return response;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    },
);

/* Accion de registro de usuario */
export const registerAsync = createAsyncThunk(
    "auth/register",
    async (userData, { rejectWithValue }) => {
        try {
            const response = await register(userData);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    },
);

/* Accion de olvido de contraseña de usuario */
export const forgotPasswordAsync = createAsyncThunk(
    "auth/forgotPassword",
    async (userData, { rejectWithValue }) => {
        try {
            const response = await forgotPassword(userData);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    },
);

/* Accion para restablecer la contraseña de usuario */
export const reestablishPasswordAsync = createAsyncThunk(
    "auth/reestablishPassword",
    async (userData, { rejectWithValue }) => {
        try {
            const response = await reestablishPassword(userData);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    },
);

/* Accion para activar la cuenta del usuario */
export const activateAccountAsync = createAsyncThunk(
    "auth/activateAccount",
    async (token, { rejectWithValue }) => {
        try {
            const response = await activateAccount(token);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    },
);
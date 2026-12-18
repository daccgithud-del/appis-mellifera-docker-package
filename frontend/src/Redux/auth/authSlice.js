// Importar las funciones asincrónicas y la utilidad para crear slices de Redux
import {
    createSlice,
    createSelector,
} from "@reduxjs/toolkit";
import { activateAccountAsync, forgotPasswordAsync, loginAsync, reestablishPasswordAsync, registerAsync } from "./authAsyncActions";
import { isTokenValid, tokenRole, tokenUsername } from "../../utils/jwtUtils";


const tokenFromLocalStorage = localStorage.getItem("token");

// Definir el estado inicial del slice de autenticación
const initialState = {
    token: tokenFromLocalStorage,
    authenticated: isTokenValid(tokenFromLocalStorage),
    username: tokenUsername(tokenFromLocalStorage),
    role: tokenRole(tokenFromLocalStorage),
    isLoading: false,
    error: null,
    succes: false,
};


// Crear el slice de Redux para manejar el estado de autenticación
const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        // Reductor para cerrar la sesión
        logout: (state) => {
            state.token = null;
            state.authenticated = false;
            state.username = null;
            state.role = null;
            localStorage.removeItem("token");
            localStorage.removeItem("refreshToken");
        },
        resetSucces(state) {
            state.succes = false;
        },
        // Limpia el error
        clearError(state) {
          state.error = null;
        },
    },
    extraReducers: (builder) => {
        // Reductores asincrónicos
        builder
            // Reductor para el inicio de sesión
            .addCase(loginAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(loginAsync.fulfilled, (state, action) => {
                state.isLoading = false;
                state.token = action.payload.token,
                state.authenticated = isTokenValid(action.payload.token),
                state.username = tokenUsername(action.payload.token),
                state.role = tokenRole(action.payload.token),
                state.authenticated = true;
            })
            .addCase(loginAsync.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })
            // Reductor para el registro
            .addCase(registerAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(registerAsync.fulfilled, (state, action) => {
                state.isLoading = false;
                state.username = action.payload;
                state.succes = true;
            })
            .addCase(registerAsync.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })
            // Reductor para el enviar el restablecimiento de la contraseña
            .addCase(forgotPasswordAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(forgotPasswordAsync.fulfilled, (state, action) => {
                state.isLoading = false;
                state.username = action.payload;
                state.succes = true;
            })
            .addCase(forgotPasswordAsync.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })
            // Reductor para el restablecer la contraseña
            .addCase(reestablishPasswordAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(reestablishPasswordAsync.fulfilled, (state, action) => {
                state.isLoading = false;
                state.username = action.payload;
                state.succes = true;
            })
            .addCase(reestablishPasswordAsync.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })
            // Reductor para activar una cuenta
            .addCase(activateAccountAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(activateAccountAsync.fulfilled, (state, action) => {
                state.isLoading = false;
                state.username = action.payload;
                state.succes = true;
            })
            .addCase(activateAccountAsync.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            });
    },
});

/* Se exportan los selectores, acciones y reducers */
const selectAuthSlice = (state) => state.auth;

export const { clearError } = authSlice.actions;
export const { logout, resetSucces } = authSlice.actions;

export const selectUserName = createSelector(selectAuthSlice, (auth) => auth.username);
export const selectToken = createSelector(selectAuthSlice, (auth) => auth.token);
export const selectRole = createSelector(selectAuthSlice, (auth) => auth.role);
export const selectIsLoading = createSelector(selectAuthSlice,(auth) => auth.isLoading,);
export const selectError = createSelector(selectAuthSlice,(auth) => auth.error,);
export const selectSucces = createSelector(selectAuthSlice,(auth) => auth.succes,);
export const selectAuthenticated = createSelector(selectAuthSlice,(auth) => auth.authenticated,);

export default authSlice.reducer;

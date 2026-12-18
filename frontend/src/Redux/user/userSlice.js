// Importacion de las funciones asincrónicas y la utilidad para crear slices de Redux
import { createSlice, createSelector } from "@reduxjs/toolkit";
import { deleteUserAsync, getUserByUsernameAsync, getUsersAsync, updateUserAsync } from "./userAsyncAction";
import { addToast } from "@heroui/react";

// Estado inicial del slice de autenticación
const initialState = {
    user: null,
    users: [],
    isLoading: true,
    error: null,
    succes: false,
};

// Slice de Redux para manejar el estado de autenticación
const userSlice = createSlice({
    name: "user",
    initialState,
    reducers: {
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
            // Reductor para obtener la información del usuario por el nombre de usuario
            .addCase(getUserByUsernameAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(getUserByUsernameAsync.fulfilled, (state, action) => {
                state.user = action.payload;
                state.isLoading = false;
            })
            .addCase(getUserByUsernameAsync.rejected, (state, action) => {
                state.error = action.payload;
                state.isLoading = false;
            })
            // Reductor para obtener la información de los usuarios
            .addCase(getUsersAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(getUsersAsync.fulfilled, (state, action) => {
                state.users = action.payload;
                state.isLoading = false;
                state.succes = true;
                addToast({
                    title: "Usuarios obtenidos correctamente.",
                    color: "success",
                });
            })
            .addCase(getUsersAsync.rejected, (state, action) => {
                state.error = action.payload;
                state.isLoading = false;
                addToast({
                    title: "Error al obtener los usuarios.",
                    color:"danger"
                  });
            })
            // Reductor para actualizar la información del usuario
            .addCase(updateUserAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(updateUserAsync.fulfilled, (state) => {
                state.isLoading = false;
                state.succes = true;
                addToast({
                    title: "Usuario actualizado correctamente.",
                    color:"success"
                  });
            })
            .addCase(updateUserAsync.rejected, (state, action) => {
                state.error = action.payload;
                state.isLoading = false;
                addToast({
                    title: "Error al actualizar el usuario.",
                    color:"danger"
                  });
            })
            // Reductor para eliminar un usuario
            .addCase(deleteUserAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(deleteUserAsync.fulfilled, (state,) => {
                state.isLoading = false;
                state.succes = true;
                addToast({
                    title: "Usuario eliminado correctamente.",
                    color:"success"
                  });
            })
            .addCase(deleteUserAsync.rejected, (state, action) => {
                state.error = action.payload;
                state.isLoading = false;
                addToast({
                    title: "Error al eliminar el usuario.",
                    color:"danger"
                  });
            });
    },
});

/* Se exportan los selectores, acciones y reducers */
// Selectores
const selectUserSlice = (state) => state.user;
export const selectUser = createSelector(selectUserSlice, (user) => user.user);
export const selectUsers = createSelector(selectUserSlice, (user) => user.users);
export const selectIsLoading = createSelector(selectUserSlice,(user) => user.isLoading,);
export const selectError = createSelector(selectUserSlice,(user) => user.error,);
export const selectSucces = createSelector(selectUserSlice,(user) => user.succes,);

// Acciones
export const { clearError, resetSucces } = userSlice.actions;

// Reducer
export default userSlice.reducer;

// Importacion las funciones asincrónicas y la utilidad para crear slices de Redux
import { createSlice, createSelector } from "@reduxjs/toolkit";
import {
    addAnalysisToSampleAsync,
    createSampleAsync,
    deleteInformedConsentAsync,
    deleteSampleAsync,
    deleteSubAnalysisAsync,
    downloadFileAsync,
    downloadSampleAsync,
    evaluateSampleByIdAsync,
    getSampleByIdAsync,
    getSamplesAsync,
    getSamplesByBeekeeperAsync,
    requestCorrelationAsync,
    sendEmailToBeekeperAsync,
    updateSampleAsync,
    updateSampleStatusAsync,
    uploadCorrelationReportAsync,
} from "./sampleAsyncActions";
import { addToast } from "@heroui/react";

// Estado inicial del slice de sample
const initialState = {
    selectedSample: null,
    samples: [],
    isLoading: false,
    error: null,
    succes: false,
};

// Slice de Redux para manejar el estado de la carga de archivos
const sampleSlice = createSlice({
    name: "sample",
    initialState,
    reducers: {
        setSelectedSample(state, action) {
            state.selectedSample = action.payload;
        },
        clearSelectedSample(state) {
            state.selectedSample = null;
        },
        resetSucces(state) {
            state.succes = false;
        },
    },
    extraReducers: (builder) => {
        // Reductores asincrónicos
        builder
            // Reductor para la crear una muestra
            .addCase(createSampleAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
                addToast({
                    title: "Guardando la muestra ...",
                    promise: new Promise((resolve) =>
                        setTimeout(resolve, 3000),
                    ),
                    color: "primary",
                });
            })
            .addCase(createSampleAsync.fulfilled, (state, action) => {
                state.isLoading = false;
                state.file = action.payload;
                state.succes = true;
                addToast({
                    title: "Muestra guardada correctamente.",
                    color: "success",
                });
            })
            .addCase(createSampleAsync.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
                console.log(action.payload);
                addToast({
                    title: "Error al guardar la muestra.",
                    description: action.payload,
                    color: "danger",
                });
            })
            // Reductor para la agregar análisis a una muestra
            .addCase(addAnalysisToSampleAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
                addToast({
                    title: "Cargando ...",
                    promise: new Promise((resolve) =>
                        setTimeout(resolve, 3000),
                    ),
                    color: "primary",
                });
            })
            .addCase(addAnalysisToSampleAsync.fulfilled, (state, action) => {
                state.isLoading = false;
                state.file = action.payload;
                state.succes = true;
                addToast({
                    title: "Analisis agregados correctamente.",
                    color: "success",
                });
            })
            .addCase(addAnalysisToSampleAsync.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
                addToast({
                    title: "Error al agregar los análisis.",
                    description: action.payload,
                    color: "danger",
                });
            })
            // Reductor para actualizar una muestra
            .addCase(updateSampleAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(updateSampleAsync.fulfilled, (state, action) => {
                state.isLoading = false;
                state.file = action.payload;
                state.succes = true;
                addToast({
                    title: "Muestra actualizada correctamente.",
                    color: "success",
                });
            })
            .addCase(updateSampleAsync.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
                addToast({
                    title: "Error al actualizar la muestra.",
                    color: "danger",
                });
            })
            // Reductor para obtener las muestras
            .addCase(getSamplesAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(getSamplesAsync.fulfilled, (state, action) => {
                state.isLoading = false;
                state.samples = action.payload;
                addToast({
                    title: "Muestras obtenidas correctamente.",
                    color: "success",
                });
            })
            .addCase(getSamplesAsync.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
                addToast({
                    title: "Error al obtener las muestras.",
                    color: "danger",
                });
            })
            // Reductor para obtener una muestra
            .addCase(getSampleByIdAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(getSampleByIdAsync.fulfilled, (state, action) => {
                state.isLoading = false;
                state.selectedSample = action.payload;
            })
            .addCase(getSampleByIdAsync.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })
            // Reductor para obtener las muestras si es un apicultor
            .addCase(getSamplesByBeekeeperAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(getSamplesByBeekeeperAsync.fulfilled, (state, action) => {
                state.isLoading = false;
                state.samples = action.payload;
                addToast({
                    title: "Muestras obtenidas correctamente.",
                    color: "success",
                });
            })
            .addCase(getSamplesByBeekeeperAsync.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
                addToast({
                    title: "Error al obtener las muestras.",
                    color: "danger",
                });
            })
            // Reductor para descargar archivo
            .addCase(downloadFileAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(downloadFileAsync.fulfilled, (state) => {
                state.isLoading = false;
                addToast({
                    title: "Archivo descargado correctamente.",
                    color: "success",
                });
            })
            .addCase(downloadFileAsync.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
                addToast({
                    title: "Error al descargar el archivo.",
                    color: "danger",
                });
            })
            // Reductor para descargar una muestra
            .addCase(downloadSampleAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(downloadSampleAsync.fulfilled, (state) => {
                state.isLoading = false;
                addToast({
                    title: "Muestra descargada correctamente.",
                    color: "success",
                });
            })
            .addCase(downloadSampleAsync.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
                addToast({
                    title: "Error al descargar la muestra.",
                    color: "danger",
                });
            })
            // Reductor para eliminar una muestra
            .addCase(deleteSampleAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(deleteSampleAsync.fulfilled, (state) => {
                state.isLoading = false;
                addToast({
                    title: "Muestra eliminada correctamente.",
                    color: "success",
                });
            })
            .addCase(deleteSampleAsync.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
                addToast({
                    title: "Error al eliminar la muestra.",
                    color: "danger",
                });
            })
            // Reductor para eliminar un consentimiento informado
            .addCase(deleteInformedConsentAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(deleteInformedConsentAsync.fulfilled, (state) => {
                state.isLoading = false;
                addToast({
                    title: "Consentimiento informado eliminado correctamente.",
                    color: "success",
                });
            })
            .addCase(deleteInformedConsentAsync.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
                addToast({
                    title: "Error al eliminar el contentimiento informado.",
                    color: "danger",
                });
            })
            // Reductor para eliminar un subanálisis
            .addCase(deleteSubAnalysisAsync.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(deleteSubAnalysisAsync.fulfilled, (state) => {
                state.isLoading = false;
                addToast({
                    title: "Tipo de analisis eliminado correctamente.",
                    color: "success",
                });
            })
            .addCase(deleteSubAnalysisAsync.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
                addToast({
                    title: "Error al eliminar el tipo de analisis.",
                    color: "danger",
                });
            })
            .addCase(updateSampleStatusAsync.pending, (state) => {
                state.error = null;
            })
            .addCase(updateSampleStatusAsync.fulfilled, () => {})
            .addCase(updateSampleStatusAsync.rejected, (state, action) => {
                state.error = action.payload;
            })
            .addCase(sendEmailToBeekeperAsync.pending, (state) => {
                state.error = null;
                addToast({
                    title: "Cargando ...",
                    promise: new Promise((resolve) =>
                        setTimeout(resolve, 3000),
                    ),
                    color: "primary",
                });
            })
            .addCase(sendEmailToBeekeperAsync.fulfilled, () => {
                addToast({
                    title: "Correo enviado correctamente.",
                    color: "success",
                });
            })
            .addCase(sendEmailToBeekeperAsync.rejected, (state, action) => {
                state.error = action.payload;
                addToast({
                    title: "Error al enviar el correo.",
                    color: "danger",
                });
            })
            .addCase(requestCorrelationAsync.pending, (state) => {
                state.error = null;
                addToast({
                    title: "Cargando ...",
                    promise: new Promise((resolve) =>
                        setTimeout(resolve, 3000),
                    ),
                    color: "primary",
                });
            })
            .addCase(requestCorrelationAsync.fulfilled, () => {
                addToast({
                    title: "Solicitud de correlación enviada correctamente.",
                    color: "success",
                });
            })
            .addCase(requestCorrelationAsync.rejected, (state, action) => {
                state.error = action.payload;
                addToast({
                    title: "Error al enviar la solicitud de correlación.",
                    color: "danger",
                });
            })
            .addCase(uploadCorrelationReportAsync.pending, (state) => {
                state.error = null;
                addToast({
                    title: "Subiendo informe de correlación...",
                    color: "primary",
                });
            })
            .addCase(uploadCorrelationReportAsync.fulfilled, () => {
                addToast({
                    title: "Informe de correlación adjuntado correctamente.",
                    color: "success",
                });
            })
            .addCase(uploadCorrelationReportAsync.rejected, (state, action) => {
                state.error = action.payload;
                addToast({
                    title:
                        action.payload?.message || "Error al subir el informe",
                    color: "danger",
                });
            })
            .addCase(evaluateSampleByIdAsync.pending, (state) => {
                state.error = null;
                state.isLoading = true;
                addToast({
                    title: "Evaluando muestra...",
                    color: "primary",
                });
            })
            .addCase(evaluateSampleByIdAsync.fulfilled, (state) => {
                state.isLoading = false;
                addToast({
                    title: "Muestra evaluada correctamente.",
                    color: "success",
                });
            })
            .addCase(evaluateSampleByIdAsync.rejected, (state, action) => {
                state.error = action.payload;
                state.isLoading = false;
                addToast({
                    title:
                        action.payload?.message || "Error al evaluar la muestra",
                    color: "danger",
                });
            });
    },
});

/* Se exportan los selectores, acciones y reducers */
export const { setSelectedSample, clearSelectedSample, resetSucces } =
    sampleSlice.actions;

const selectSampleSlice = (state) => state.sample;
export const selectSamples = createSelector(
    selectSampleSlice,
    (sample) => sample.samples,
);
export const selectSample = createSelector(
    selectSampleSlice,
    (sample) => sample.selectedSample,
);
export const selectIsLoading = createSelector(
    selectSampleSlice,
    (sample) => sample.isLoading,
);
export const selectError = createSelector(
    selectSampleSlice,
    (sample) => sample.error,
);
export const selectSucces = createSelector(
    selectSampleSlice,
    (sample) => sample.succes,
);

export default sampleSlice.reducer;

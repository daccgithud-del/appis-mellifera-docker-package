import { createAsyncThunk } from "@reduxjs/toolkit";
import {  addAnalysisToSample, createSample, deleteInformedConsent, deleteSample, deleteSubAnalysis, downloadFile, downloadSample, evaluateSample, evaluateSampleById, getSampleById, getSamples, getSamplesByBeekeeper, requestCorrelation, sendEmailToBeekeper, updateSample, updateSampleStatus, uploadCorrelationReport } from '../../api/sampleApi';

// Accion asincrónicas para crear una muestra
export const createSampleAsync = createAsyncThunk(
    "sample/createSample",
    async (fileData, { rejectWithValue }) => {
        try {
            const response = await createSample(fileData);
            return response;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    },
);

// Accion asincrónicas para añadir analsis a una muestra
export const addAnalysisToSampleAsync = createAsyncThunk(
    "sample/addAnalysisToSampleAsync",
    async ({ sampleId, analysis }, { rejectWithValue }) => {
        try {
            const response = await addAnalysisToSample(sampleId, analysis);
            return response;
        } catch (error) {
            console.log("error", error);
            return rejectWithValue(error.message);
        }
    },
);

// Acción asincrónica para obtener las muestras segun el usuario
export const getSamplesAsync = createAsyncThunk(
    "sample/getSamplesAsync",
    async (_, { rejectWithValue }) => {
        try {
            const response = await getSamples();
            return await response.data;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    },
);

// Acción asincrónica para obtener las muestras segun el usuario
export const getSampleByIdAsync = createAsyncThunk(
    "sample/getSampleByIdAsync",
    async (sampleId, { rejectWithValue }) => {
        try {
            const response = await getSampleById(sampleId);
            return await response.data;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    },
);

// Acción asincrónica para obtener las muestras
export const getSamplesByBeekeeperAsync = createAsyncThunk(
    "sample/getSamplesByBeekeeperAsync",
    async (_, { rejectWithValue }) => {
        try {
            const response = await getSamplesByBeekeeper();
            return await response.data;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    },
);

// Acción asincrónica para descargar un documento
export const downloadFileAsync = createAsyncThunk(
    "sample/downloadFileAsync",
    async (url, { rejectWithValue }) => {
        try {
            const response = await downloadFile(url);
            return response;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    },
);

// Acción asincrónica para descargar un sample
export const downloadSampleAsync = createAsyncThunk(
    "sample/downloadSampleAsync",
    async (sampleName, { rejectWithValue }) => {
        try {
            const response = await downloadSample(sampleName);
            return response;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    },
);

// Accion asincrónica para eliminar una muestra
export const deleteSampleAsync = createAsyncThunk(
    "sample/deleteSampleAsync",
    async (id, { rejectWithValue }) => {
        try {
            const response = await deleteSample(id);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    },
);

// Accion asincrónica para eliminar un subanalisis
export const deleteSubAnalysisAsync = createAsyncThunk(
    "sample/deleteSubAnalysisAsync",
    async (sampleId, subAnalysisId, { rejectWithValue }) => {
        try {
            const response = await deleteSubAnalysis(sampleId, subAnalysisId);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    },
);

// Accion asincrónica para eliminar el Conentimiento informado
export const deleteInformedConsentAsync = createAsyncThunk(
    "sample/deleteInformedConsentAsync",
    async (id, { rejectWithValue }) => {
        try {
            const response = await deleteInformedConsent(id);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    },
);

// Accion asincrónica para habilitar o deshabilitar una muestra
export const updateSampleStatusAsync = createAsyncThunk(
    "sample/updateStatus",
    async (id, { rejectWithValue }) => {
        try {
            const response = await updateSampleStatus(id);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    },
);

// Accion asincrónica para actualizar una muestra
export const updateSampleAsync = createAsyncThunk(
    "sample/updateSample",
    async (sample, { rejectWithValue }) => {
        try {
            const response = await updateSample(sample);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    },
);

// Accion asincrónicas para evaluar una muestra
export const evaluateSampleAsync = createAsyncThunk(
    "sample/evaluateSample",
    async (fileData, { rejectWithValue }) => {
        try {
            const response = await evaluateSample(fileData);
            return response;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    },
);

// Accion asincrónicas para enviar notificacion de muestra asociada al email
export const sendEmailToBeekeperAsync = createAsyncThunk(
    "sample/sendEmailToBeekeper",
    async (sampleId, { rejectWithValue }) => {
        try {
            const response = await sendEmailToBeekeper(sampleId);
            return response;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    },
);

// Accion asincrónicas para solicitar correlación de una muestra
export const requestCorrelationAsync = createAsyncThunk(
    "sample/requestCorrelation",
    async (sampleId, { rejectWithValue }) => {
        try {
            const response = await requestCorrelation(sampleId);
            return response;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    },
);

// Accion asincrónicas para cargar el informe de correlación de una muestra
export const uploadCorrelationReportAsync = createAsyncThunk(
    "sample/uploadCorrelationReport",
    async ({ sampleId, file }, { rejectWithValue }) => {
        try {
            const response = await uploadCorrelationReport(sampleId, file);
            return response;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    },
);

// Accion asincrónica para evaluar una muestra
export const evaluateSampleByIdAsync = createAsyncThunk(
    "sample/evaluateSampleById",
    async (sampleId, { rejectWithValue }) => {
        try {
            const response = await evaluateSampleById(sampleId);
            return response;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    },
);
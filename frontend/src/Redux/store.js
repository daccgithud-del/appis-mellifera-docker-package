import { configureStore } from '@reduxjs/toolkit';
import authSlice from './auth/authSlice';
import sampleSlice from './sample/sampleSlice';
import userSlice from './user/userSlice';

// Configuración del store con "Redux Toolkit", ConfigureStore es una función que simplifica la creación del store de Redux
// el cual nos ayuda a gestionar el estado de nuestra aplicación.
const store = configureStore({
  reducer: {
    auth: authSlice,
    sample: sampleSlice,
    user: userSlice,
  }
});

export default store;

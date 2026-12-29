import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { SecurityEvaluationResult } from '../../Services/DeviceSecurityService';

export interface SecurityState {
  status: 'idle' | 'checking' | 'evaluated';
  lastResult: SecurityEvaluationResult | null;
  devBypassEnabled: boolean;
}

const initialState: SecurityState = {
  status: 'idle',
  lastResult: null,
  devBypassEnabled: false,
};

const securitySlice = createSlice({
  name: 'security',
  initialState,
  reducers: {
    setSecurityChecking(state) {
      state.status = 'checking';
    },
    setSecurityResult(state, action: PayloadAction<SecurityEvaluationResult>) {
      state.status = 'evaluated';
      state.lastResult = action.payload;
      state.devBypassEnabled = action.payload.bypassedInDev;
    },
    resetSecurityState(state) {
      state.status = 'idle';
      state.lastResult = null;
    },
  },
});

export const { setSecurityChecking, setSecurityResult, resetSecurityState } = securitySlice.actions;

export default securitySlice.reducer;

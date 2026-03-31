import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { axiosInstance } from "@/api/axios/axios";
import { endpoints } from "@/api/endPoints/endPoints";


const initialState = {
    appointments:         [],   // pending list
    acceptedAppointments: [],   // accepted list
    loading:              false,
    acceptedLoading:      false,
    actionLoading:        null, // _id of appointment being acted on
    error:                null,
  };
/* ─── fetch pending appointment list ─────────────────────────── */
export const getAppointments = createAsyncThunk(
  "appointment/getAppointments",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.get(endpoints.appoinment.appointmentList);
      return res.data?.data || res.data || [];
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

/* ─── fetch accepted appointment list ────────────────────────── */
export const getAcceptedAppointments = createAsyncThunk(
  "appointment/getAcceptedAppointments",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.get(endpoints.appoinment.appointmentAcceptedList);
      return res.data?.data || res.data || [];
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

/* ─── confirm / accept — auto-refresh both lists ─────────────── */
export const confirmAppointment = createAsyncThunk(
  "appointment/confirmAppointment",
  async (id, { dispatch, rejectWithValue }) => {
    try {
      const res = await axiosInstance.put(
        `${endpoints.appoinment.appointmentConfirm}/${id}`
      );
      // auto-refresh both lists so UI stays in sync
      dispatch(getAppointments());
      dispatch(getAcceptedAppointments());
      return { id, data: res.data };
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

/* ─── cancel / reject — auto-refresh both lists ──────────────── */
export const cancelAppointment = createAsyncThunk(
  "appointment/cancelAppointment",
  async (id, { dispatch, rejectWithValue }) => {
    try {
      const res = await axiosInstance.put(
        `${endpoints.appoinment.appointmentCancelled}/${id}`
      );
      // auto-refresh both lists so UI stays in sync
      dispatch(getAppointments());
      dispatch(getAcceptedAppointments());
      return { id, data: res.data };
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

/* ─── slice ───────────────────────────────────────────────────── */
const appointmentSlice = createSlice({
  name: "appointment",
  initialState,
  reducers: {},
  extraReducers: (builder) => {

    /* ── pending list ── */
    builder
      .addCase(getAppointments.pending, (state) => {
        state.loading = true;
        state.error   = null;
      })
      .addCase(getAppointments.fulfilled, (state, action) => {
        state.loading      = false;
        state.appointments = action.payload;
      })
      .addCase(getAppointments.rejected, (state, action) => {
        state.loading = false;
        state.error   = action.payload;
      });

    /* ── accepted list ── */
    builder
      .addCase(getAcceptedAppointments.pending, (state) => {
        state.acceptedLoading = true;
      })
      .addCase(getAcceptedAppointments.fulfilled, (state, action) => {
        state.acceptedLoading      = false;
        state.acceptedAppointments = action.payload;
      })
      .addCase(getAcceptedAppointments.rejected, (state) => {
        state.acceptedLoading = false;
      });

    /* ── confirm ── */
    builder
      .addCase(confirmAppointment.pending, (state, action) => {
        state.actionLoading = action.meta.arg;
      })
      .addCase(confirmAppointment.fulfilled, (state) => {
        state.actionLoading = null;
      })
      .addCase(confirmAppointment.rejected, (state) => {
        state.actionLoading = null;
      });

    /* ── cancel ── */
    builder
      .addCase(cancelAppointment.pending, (state, action) => {
        state.actionLoading = action.meta.arg;
      })
      .addCase(cancelAppointment.fulfilled, (state) => {
        state.actionLoading = null;
      })
      .addCase(cancelAppointment.rejected, (state) => {
        state.actionLoading = null;
      });
  },
});

export default appointmentSlice;

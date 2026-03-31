import { axiosInstance } from "@/api/axios/axios";
import { endpoints } from "@/api/endPoints/endPoints";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "sonner";

const initialState = {
  loading: false,
  userId: null,
  email: null,
  token: null,
  user: null,
};

/* ── Login ──────────────────────────────────────────────────── */
export const authLogin = createAsyncThunk(
  "/admin/auth/login",
  async (payload) => {
    const response = await axiosInstance.post(endpoints.auth.signIn, payload);
    return response.data;
  }
);

/* ── Logout — calls API then clears everything ───────────────── */
export const authLogout = createAsyncThunk(
  "/admin/auth/logout",
  async (_, { dispatch }) => {
    try {
      await axiosInstance.post("/admin/logout");
    } catch {
      // still clear local state even if API fails
    }

    // clear localStorage
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    localStorage.removeItem("role");

    // clear all cookies
    document.cookie.split(";").forEach((cookie) => {
      const name = cookie.split("=")[0].trim();
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
    });

    dispatch(logout());
    toast.success("Logged out successfully");
  }
);

const authSlice = createSlice({
  name: "authSlice",
  initialState,
  reducers: {
    loginSuccess: (state, action) => {
      state.user = action.payload;
    },
    logout: (state) => {
      state.userId = null;
      state.email  = null;
      state.token  = null;
      state.user   = null;
    },
  },
  extraReducers: (builder) => {
    builder

      /* ── Login ── */
      .addCase(authLogin.pending, (state) => {
        state.loading = true;
      })
      .addCase(authLogin.fulfilled, (state, { payload }) => {
        state.loading = false;

        if (!payload?.status) return;

        const role = payload?.data?.role;

        if (role !== "admin") {
          toast.error("Login denied. Admin access only.");
          return;
        }

        state.user  = payload.data;
        state.token = payload.token;

        localStorage.setItem("user",  JSON.stringify(payload.data));
        localStorage.setItem("token", payload.token);
        localStorage.setItem("role",  role);

        toast.success(payload.message);
      })
      .addCase(authLogin.rejected, (state) => {
        state.loading = false;
        toast.error("Login failed. Please check your credentials.");
      })

      /* ── Logout ── */
      .addCase(authLogout.pending, (state) => {
        state.loading = true;
      })
      .addCase(authLogout.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(authLogout.rejected, (state) => {
        state.loading = false;
      });
  },
});

export const { loginSuccess, logout } = authSlice.actions;
export default authSlice;

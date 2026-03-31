import { axiosInstance } from "@/api/axios/axios";
import { endpoints } from "@/api/endPoints/endPoints";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "sonner";

const initialState = {
  loading: false,
  doctor: null,
  doctors: [],
  error: null,
  departments: [],
  search: "",
  state: null,
  doctorDetails: null,
};
// doctor create
export const createDoctor = createAsyncThunk(
  "doctor/doctorCreate",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post(
        endpoints.doctor.doctorCreate,
        payload,
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data);
    }
  },
);
// doctor list
export const getDoctors = createAsyncThunk(
  "doctor/getDoctors",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(endpoints.doctor.doctorList, {
        params: {
          page: 1,
          limit: 10,
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || { message: error.message },
      );
    }
  },
);
// doctor department create
export const createDoctorDepartment = createAsyncThunk(
  "doctor/doctorDepartmentCreate",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post(
        endpoints.doctor.departmentCreate,
        payload,
      );
      return response.data;
    } catch (error) {
      // Normalize error payload for consumers
      return rejectWithValue(
        error.response?.data || { message: error.message },
      );
    }
  },
);
// doctor department list
export const getDoctorDepartments = createAsyncThunk(
  "doctor/getdoctorDepartments",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(endpoints.doctor.departmentList);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || { message: error.message },
      );
    }
  },
);

// doctor department delete
export const deleteDoctorDepartment = createAsyncThunk(
  "doctor/deleteDoctorDepartment",
  async (id, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post(
        endpoints.doctor.departmentDelete,
        {
          id,
        },
      );
      if (response.data.status === true) {
        return id;
      }
    } catch (error) {
      return rejectWithValue(
        error.response?.data || { message: error.message },
      );
    }
  },
);
// doctor delete
export const deleteDoctor = createAsyncThunk(
  "doctor/deletedoctor",
  async (id, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post(endpoints.doctor.doctorDelete, {
        id,
      });
      // return response.data;
      if (response.data.status === true) {
        return id;
      }
    } catch (error) {
      return rejectWithValue(
        error.response?.data || { message: error.message },
      );
    }
  },
);
// update doctor
export const updateDoctor = createAsyncThunk(
  "doctor/updateDoctor",
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const payload = {
        id,
        ...data,
      };
      const response = await axiosInstance.post(
        endpoints.doctor.doctorUpdate,
        payload,
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || { message: error.message },
      );
    }
  },
);

// Get doctor details
export const getDoctorDetails = createAsyncThunk(
  "doctor/getDoctordetails",
  async (id, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(
        `${endpoints.doctor.doctorDetails}/${id}`,
      );
      // console.log("response", response.data)
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || { message: error.message },
      );
    }
  },
);
// Doctor search by name
export const searchDoctorByName = createAsyncThunk(
  "doctor/searchDoctorByName",
  async (name, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(
        `${endpoints.doctor.doctorNameSearch}/${name}`,
      );
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || { message: error.message },
      );
    }
  },
);

const doctorSlice = createSlice({
  name: "doctorSlice",
  initialState,
  reducers: {
    searchData: (state, { payload }) => {
      state.search = payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createDoctor.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createDoctor.fulfilled, (state, { payload }) => {
        state.loading = false;
        state.doctor = payload;
      })
      .addCase(createDoctor.rejected, (state, { payload }) => {
        state.loading = false;
        state.error = payload;
      })
      // Department create
      .addCase(createDoctorDepartment.pending, (state) => {
        state.loading = true;
      })
      .addCase(createDoctorDepartment.fulfilled, (state, { payload }) => {
        state.loading = false;
      })
      .addCase(createDoctorDepartment.rejected, (state, { payload }) => {
        state.loading = false;
        state.error = payload;
      })
      // department list
      .addCase(getDoctorDepartments.pending, (state) => {
        state.loading = true;
      })
      .addCase(getDoctorDepartments.fulfilled, (state, action) => {
        state.loading = false;
        state.departments = action.payload.data || [];
      })
      .addCase(getDoctorDepartments.rejected, (state, { payload }) => {
        state.loading = false;
        state.error = payload;
      })
      .addCase(getDoctors.fulfilled, (state, action) => {
        state.loading = false;
        state.doctors = action.payload.data;
      })
      // Delete Product
      .addCase(deleteDoctor.fulfilled, (state, { payload }) => {
        state.doctors = state.doctors.filter(
          (doctor) => doctor._id !== payload,
        );
        toast.success("Doctor deleted successfully");
      })
      .addCase(deleteDoctor.rejected, (state, { payload }) => {
        state.loading = false;
        toast.success("Failed to delete doctor");
      })
      // update doctor
      .addCase(updateDoctor.fulfilled, (state, action) => {
        const updatedDoctor = action.payload.data;

        const index = state.doctors.findIndex(
          (doctor) => doctor._id === updatedDoctor._id,
        );

        if (index !== -1) {
          state.doctors[index] = updatedDoctor;
        }
      })
      // Doctor Details
      .addCase(getDoctorDetails.pending, (state) => {
        state.loading = true;
      })
      .addCase(getDoctorDetails.fulfilled, (state, action) => {
        state.loading = false;
        state.doctorDetails = action.payload;
      })
      .addCase(getDoctorDetails.rejected, (state) => {
        state.loading = true;
      })
      // Doctor search by name
      .addCase(searchDoctorByName.pending, (state) => {
        state.loading = true;
      })
      .addCase(searchDoctorByName.fulfilled, (state, action) => {
        state.loading = false;
        state.doctors = action.payload;
      })
      .addCase(searchDoctorByName.rejected, (state) => {
        state.loading = true;
      });
  },
});

export const { searchData } = doctorSlice.actions;
export default doctorSlice;

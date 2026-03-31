// "use client";

// import axios from "axios";
// import { Cookies } from "react-cookie";

// export const BaseURL = "http://localhost:4000";

// const cookies = new Cookies();

// export const axiosInstance = axios.create({
//   baseURL: BaseURL,
//   withCredentials: true,
// });

// /* ---------------- REQUEST INTERCEPTOR ---------------- */

// axiosInstance.interceptors.request.use(
//   (config) => {
//     const accessToken = cookies.get("accessToken");

//     console.log("Access Token:", accessToken);

//     if (accessToken) {
//       config.headers = config.headers || {};
//       // Support both custom header and Authorization Bearer scheme
//       config.headers["x-access-token"] = accessToken;
//       config.headers["Authorization"] = `Bearer ${accessToken}`;
//     } else {
//       // No JS-accessible token found. If the backend uses HttpOnly cookies
//       // for auth, withCredentials=true will ensure cookies are sent.
//     }

//     return config;
//   },
//   (error) => Promise.reject(error)
// );

// /* ---------------- RESPONSE INTERCEPTOR ---------------- */

// axiosInstance.interceptors.response.use(
//   (response) => response,
//   async (error) => {
//     const originalRequest = error.config;

//     /* If access token expired */
//     if (error.response?.status === 401 && !originalRequest._retry) {
//       originalRequest._retry = true;

//       try {
//         const refreshToken = cookies.get("refreshToken");

//         // If refresh token is accessible via JS (not HttpOnly), send it in the body.
//         // Otherwise call refresh endpoint with credentials so server can read HttpOnly cookie.
//         let refreshResponse;
//         if (refreshToken) {
//           refreshResponse = await axios.post(`${BaseURL}/refresh-token`, { refreshToken }, { withCredentials: true });
//         } else {
//           refreshResponse = await axios.post(`${BaseURL}/refresh-token`, {}, { withCredentials: true });
//         }

//         const newAccessToken = refreshResponse.data?.accessToken;

//         if (!newAccessToken) {
//           throw new Error("Failed to refresh access token");
//         }

//         /* Save new access token */
//         cookies.set("accessToken", newAccessToken, {
//           path: "/",
//           sameSite: "lax",
//         });

//         /* Retry original request */
//         originalRequest.headers = originalRequest.headers || {};
//         originalRequest.headers["x-access-token"] = newAccessToken;
//         originalRequest.headers["Authorization"] = `Bearer ${newAccessToken}`;

//         return axiosInstance(originalRequest);
//       } catch (refreshError) {
//         console.error("Refresh token failed:", refreshError);

//         /* Logout user */
//         cookies.remove("accessToken", { path: "/" });
//         cookies.remove("refreshToken", { path: "/" });

//         window.location.href = "/login";

//         return Promise.reject(refreshError);
//       }
//     }

//     /* Forbidden */
//     if (error.response?.status === 403) {
//       // Inspect server message to decide whether this is an auth/token issue
//       const msg = error.response?.data?.message?.toLowerCase() || "";
//       const tokenRelated = msg.includes("token") || msg.includes("invalid") || msg.includes("unauthorized") || msg.includes("expired");

//       if (tokenRelated) {
//         console.warn("Forbidden due to token/authorization issue - clearing tokens");
//         cookies.remove("accessToken", { path: "/" });
//         cookies.remove("refreshToken", { path: "/" });
//         // redirect to login so user can re-authenticate
//         window.location.href = "/login";
//       } else {
//         // Not a token problem (likely insufficient permissions). Do not clear tokens automatically.
//         console.warn("Forbidden - insufficient permissions; tokens preserved");
//       }
//     }

//     return Promise.reject(error);
//   }
// );




import axios from "axios";
import { Cookies } from "react-cookie";
export const BaseURL = /*process.env.NEXT_PUBLIC_BACKEND_URL ||*/ "http://localhost:4000";


console.log("BaseURL:", BaseURL);
export const axiosInstance = axios.create({
  baseURL: BaseURL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials:true
});


axiosInstance.interceptors.request.use(
  function (config) {
    const cookie = new Cookies();
    const token = cookie.get("token");
    if (token) {
      config.headers = config.headers || {};
      config.headers["x-access-token"] = token; 
    }

    return config;
  },
  function (error) {
    return Promise.reject(error);
  }
);


axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status === 403 &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;

      const res = await axios.post(
        `${BaseURL}/admin/refresh-token`,
        {},
        { withCredentials: true }
      );

      const newAccessToken = res.data.token;

      const cookies = new Cookies();
      cookies.set("token", newAccessToken, {
        path: "/",
        sameSite: "lax",
      });

      originalRequest.headers["x-access-token"] = newAccessToken;

      return axiosInstance(originalRequest);
    }

    return Promise.reject(error);
  }
);
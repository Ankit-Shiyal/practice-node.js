import axios from "axios";

const BASE_URL = import.meta.env.VITE_BASE_URL || "http://localhost:5000";

const getHeaders = () => ({
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

export async function registerUser(userData) {
  try {
    const res = await axios.post(`${BASE_URL}/user/add`, userData);
    return res.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || error.message);
  }
}

export async function loginUser(userData) {
  try {
    const res = await axios.post(`${BASE_URL}/user/login`, userData);
    return res.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || error.message);
  }
}

export async function getProfile() {
  try {
    const res = await axios.get(`${BASE_URL}/user/authLogin`, {
      headers: getHeaders(),
    });
    return res.data.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || error.message);
  }
}

export async function updateProfile(profileData) {
  try {
    const res = await axios.patch(`${BASE_URL}/user/update`, profileData, {
      headers: getHeaders(),
    });
    return res.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || error.message);
  }
}

export async function uploadResume(formData) {
  try {
    const res = await axios.post(`${BASE_URL}/user/uploadResume`, formData, {
      headers: getHeaders(),
    });
    return res.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || error.message);
  }
}

export async function getSavedJobs() {
  try {
    const res = await axios.get(`${BASE_URL}/user/savedJobs`, {
      headers: getHeaders(),
    });
    return res.data.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || error.message);
  }
}

export async function toggleSaveJob(jobId) {
  try {
    const res = await axios.post(
      `${BASE_URL}/user/savedJobs/${jobId}`,
      {},
      { headers: getHeaders() }
    );
    return res.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || error.message);
  }
}

export async function logoutUser() {
  try {
    const res = await axios.post(
      `${BASE_URL}/user/logOut`,
      {},
      { headers: getHeaders() }
    );
    return res.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || error.message);
  }
}

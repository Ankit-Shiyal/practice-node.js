import axios from "axios";

const BASE_URL = import.meta.env.VITE_BASE_URL || "http://localhost:5000";

const getHeaders = () => ({
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

export async function getAdminStats() {
  try {
    const res = await axios.get(`${BASE_URL}/admin/dashBordStatics`, {
      headers: getHeaders(),
    });
    return res.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || error.message);
  }
}

export async function getAdminUsers(params = {}) {
  try {
    const res = await axios.get(`${BASE_URL}/admin/getAll`, {
      headers: getHeaders(),
      params,
    });
    return res.data.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || error.message);
  }
}

export async function toggleUserStatus(id) {
  try {
    const res = await axios.patch(
      `${BASE_URL}/admin/toggleUserStatus/${id}`,
      {},
      { headers: getHeaders() }
    );
    return res.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || error.message);
  }
}

export async function deleteAdminUser(id) {
  try {
    const res = await axios.delete(`${BASE_URL}/admin/deleteUser/${id}`, {
      headers: getHeaders(),
    });
    return res.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || error.message);
  }
}

export async function getAdminJobs(params = {}) {
  try {
    const res = await axios.get(`${BASE_URL}/admin/getAllJobs`, {
      headers: getHeaders(),
      params,
    });
    return res.data.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || error.message);
  }
}

export async function deleteAdminJob(id) {
  try {
    const res = await axios.delete(`${BASE_URL}/admin/deleteJob/${id}`, {
      headers: getHeaders(),
    });
    return res.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || error.message);
  }
}

export async function getAdminApplications(params = {}) {
  try {
    const res = await axios.get(`${BASE_URL}/admin/getAllApplications`, {
      headers: getHeaders(),
      params,
    });
    return res.data.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || error.message);
  }
}

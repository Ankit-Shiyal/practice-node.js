import axios from "axios";

const BASE_URL = import.meta.env.VITE_BASE_URL || "http://localhost:5000";

const getHeaders = () => ({
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

export async function getAllJobs(params = {}) {
  try {
    const res = await axios.get(`${BASE_URL}/job/getAllJobs`, { params });
    return res.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || error.message);
  }
}

export async function getJobById(id) {
  try {
    const res = await axios.get(`${BASE_URL}/job/${id}`);
    return res.data.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || error.message);
  }
}

export async function getMyJobs(params = {}) {
  try {
    const res = await axios.get(`${BASE_URL}/job/myJobs`, {
      headers: getHeaders(),
      params,
    });
    return res.data.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || error.message);
  }
}

export async function addJob(jobData) {
  try {
    const res = await axios.post(`${BASE_URL}/job/addJob`, jobData, {
      headers: getHeaders(),
    });
    return res.data.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || error.message);
  }
}

export async function updateJob(id, jobData) {
  try {
    const res = await axios.patch(`${BASE_URL}/job/updateJob/${id}`, jobData, {
      headers: getHeaders(),
    });
    return res.data.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || error.message);
  }
}

export async function deleteJob(id) {
  try {
    const res = await axios.delete(`${BASE_URL}/job/deleteJob/${id}`, {
      headers: getHeaders(),
    });
    return res.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || error.message);
  }
}

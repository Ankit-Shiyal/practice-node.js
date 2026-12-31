import axios from "axios";

const BASE_URL = import.meta.env.VITE_BASE_URL || "http://localhost:5000";

const getHeaders = () => ({
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

export async function applyForJob(jobId, formData) {
  try {
    const res = await axios.post(
      `${BASE_URL}/application/apply/${jobId}`,
      formData,
      { headers: getHeaders() }
    );
    return res.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || error.message);
  }
}

export async function getMyApplications(params = {}) {
  try {
    const res = await axios.get(`${BASE_URL}/application/myApplications`, {
      headers: getHeaders(),
      params,
    });
    return res.data.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || error.message);
  }
}

export async function getJobApplications(jobId, params = {}) {
  try {
    const res = await axios.get(
      `${BASE_URL}/application/jobApplicants/${jobId}`,
      {
        headers: getHeaders(),
        params,
      }
    );
    return res.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || error.message);
  }
}

export async function updateApplicationStatus(applicationId, payload) {
  try {
    const res = await axios.patch(
      `${BASE_URL}/application/updateStatus/${applicationId}`,
      payload,
      { headers: getHeaders() }
    );
    return res.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || error.message);
  }
}

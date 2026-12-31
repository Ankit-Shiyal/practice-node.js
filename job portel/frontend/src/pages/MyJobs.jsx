import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Container, Table, Button, Alert } from "react-bootstrap";
import { getMyJobs, updateJob, deleteJob } from "../api/jobApi";
import StatusBadge from "../components/StatusBadge";

export default function MyJobs() {
  const [jobs, setJobs] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    getMyJobs().then((data) => setJobs(data || [])).catch((e) => setError(e.message));
  }, []);

  const toggleStatus = async (job) => {
    const status = job.status === "Open" ? "Closed" : "Open";
    const updated = await updateJob(job._id, { status });
    setJobs((prev) => prev.map((j) => (j._id === job._id ? { ...j, status: updated.status } : j)));
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this job?")) return;
    await deleteJob(id);
    setJobs((prev) => prev.filter((j) => j._id !== id));
  };

  return (
    <Container className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3 className="fw-bold mb-0">My Jobs ({jobs.length})</h3>
        <Link to="/add-job" className="btn btn-primary btn-sm">+ Post Job</Link>
      </div>
      {error && <Alert variant="danger">{error}</Alert>}
      {jobs.length === 0 ? (
        <Alert variant="info">No jobs posted yet.</Alert>
      ) : (
        <Table striped bordered hover responsive className="bg-white align-middle">
          <thead>
            <tr>
              <th>Title</th>
              <th>Location</th>
              <th>Type</th>
              <th>Applicants</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((j) => (
              <tr key={j._id}>
                <td><Link to={`/jobs/${j._id}`}>{j.title}</Link></td>
                <td>{j.location}</td>
                <td>{j.jobType}</td>
                <td><Link to={`/applicants/${j._id}`}>{j.applicantsCount || 0} View</Link></td>
                <td><StatusBadge status={j.status} /></td>
                <td className="d-flex gap-1">
                  <Button size="sm" variant="outline-secondary" onClick={() => toggleStatus(j)}>
                    {j.status === "Open" ? "Close" : "Reopen"}
                  </Button>
                  <Link to={`/edit-job/${j._id}`} className="btn btn-sm btn-outline-primary">Edit</Link>
                  <Button size="sm" variant="outline-danger" onClick={() => remove(j._id)}>Delete</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </Container>
  );
}

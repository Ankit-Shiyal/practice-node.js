import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Container, Table, Alert } from "react-bootstrap";
import { getMyApplications } from "../api/applicationApi";
import StatusBadge from "../components/StatusBadge";

export default function MyApplications() {
  const [apps, setApps] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    getMyApplications().then((data) => setApps(data || [])).catch((e) => setError(e.message));
  }, []);

  return (
    <Container className="py-4">
      <h3 className="fw-bold mb-3">My Applications ({apps.length})</h3>
      {error && <Alert variant="danger">{error}</Alert>}
      {apps.length === 0 ? (
        <Alert variant="info">No applications yet. <Link to="/jobs">Browse Jobs</Link></Alert>
      ) : (
        <Table striped bordered hover responsive className="bg-white">
          <thead>
            <tr>
              <th>Job</th>
              <th>Company</th>
              <th>Status</th>
              <th>Latest Note</th>
              <th>Resume</th>
            </tr>
          </thead>
          <tbody>
            {apps.map((a) => (
              <tr key={a._id}>
                <td>{a.job ? <Link to={`/jobs/${a.job._id}`}>{a.job.title}</Link> : "Removed"}</td>
                <td>{a.job?.companyName}</td>
                <td><StatusBadge status={a.status} /></td>
                <td className="small">{a.statusHistory?.[a.statusHistory.length - 1]?.note || "-"}</td>
                <td>{a.resumeUrl && <a href={a.resumeUrl} target="_blank" rel="noreferrer">View</a>}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </Container>
  );
}

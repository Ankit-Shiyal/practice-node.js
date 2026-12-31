import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Container, Table, Form, Button, Alert } from "react-bootstrap";
import { getJobApplications, updateApplicationStatus } from "../api/applicationApi";
import StatusBadge from "../components/StatusBadge";

const STATUSES = ["Applied", "Shortlisted", "Interview", "Selected", "Rejected"];

export default function JobApplicants() {
  const { jobId } = useParams();
  const [title, setTitle] = useState("");
  const [apps, setApps] = useState([]);
  const [error, setError] = useState("");
  const [statusMap, setStatusMap] = useState({});
  const [noteMap, setNoteMap] = useState({});

  useEffect(() => {
    getJobApplications(jobId)
      .then((res) => {
        setTitle(res.jobTitle || "");
        const list = res.data || [];
        setApps(list);
        const sm = {};
        list.forEach((a) => (sm[a._id] = a.status));
        setStatusMap(sm);
      })
      .catch((e) => setError(e.message));
  }, [jobId]);

  const saveStatus = async (id) => {
    try {
      const res = await updateApplicationStatus(id, {
        status: statusMap[id],
        note: noteMap[id] || "",
      });
      setApps((prev) => prev.map((a) => (a._id === id ? { ...a, ...res.data } : a)));
      setNoteMap((prev) => ({ ...prev, [id]: "" }));
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <Container className="py-4">
      <Link to="/my-jobs" className="btn btn-sm btn-outline-secondary mb-3">← Back</Link>
      <h3 className="fw-bold mb-3">Applicants - {title}</h3>
      {error && <Alert variant="danger">{error}</Alert>}
      {apps.length === 0 ? (
        <Alert variant="info">No applicants yet.</Alert>
      ) : (
        <Table striped bordered hover responsive className="bg-white align-middle">
          <thead>
            <tr>
              <th>Candidate</th>
              <th>Contact</th>
              <th>Resume</th>
              <th>Current</th>
              <th>Update Status</th>
            </tr>
          </thead>
          <tbody>
            {apps.map((a) => (
              <tr key={a._id}>
                <td>{a.candidate?.name}</td>
                <td className="small">{a.candidate?.email}<br />{a.candidate?.phone}</td>
                <td>{a.resumeUrl && <a href={a.resumeUrl} target="_blank" rel="noreferrer">Open</a>}</td>
                <td><StatusBadge status={a.status} /></td>
                <td style={{ minWidth: 260 }}>
                  <div className="d-flex gap-1 mb-1">
                    <Form.Select
                      size="sm"
                      value={statusMap[a._id] || a.status}
                      onChange={(e) => setStatusMap((p) => ({ ...p, [a._id]: e.target.value }))}
                    >
                      {STATUSES.map((s) => <option key={s}>{s}</option>)}
                    </Form.Select>
                    <Button size="sm" onClick={() => saveStatus(a._id)}>Save</Button>
                  </div>
                  <Form.Control
                    size="sm"
                    placeholder="Note"
                    value={noteMap[a._id] || ""}
                    onChange={(e) => setNoteMap((p) => ({ ...p, [a._id]: e.target.value }))}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </Container>
  );
}

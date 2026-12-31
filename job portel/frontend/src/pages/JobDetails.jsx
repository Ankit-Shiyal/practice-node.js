import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Container, Card, Row, Col, Button, Badge, Form, Alert, Modal } from "react-bootstrap";
import { getJobById, deleteJob } from "../api/jobApi";
import { applyForJob } from "../api/applicationApi";
import { toggleSaveJob } from "../api/authApi";
import { useAuth } from "../context/AuthContext";
import StatusBadge from "../components/StatusBadge";
import { formatSalary } from "../components/JobCard";

export default function JobDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();
  const [job, setJob] = useState(null);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");
  const [show, setShow] = useState(false);
  const [coverLetter, setCoverLetter] = useState("");
  const [resume, setResume] = useState(null);

  useEffect(() => {
    getJobById(id).then(setJob).catch((err) => setError(err.message));
  }, [id]);

  const isSaved =
    user?.role === "candidate" &&
    user?.savedJobs?.some((j) => (j._id || j) === id);

  const handleSave = async () => {
    try {
      const res = await toggleSaveJob(id);
      refreshUser({ ...user, savedJobs: res.savedJobs || [] });
      setMsg(res.message);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleApply = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const fd = new FormData();
      fd.append("coverLetter", coverLetter);
      if (resume) fd.append("resume", resume);
      await applyForJob(id, fd);
      setMsg("Applied successfully!");
      setShow(false);
      setJob((prev) => ({ ...prev, applicantsCount: (prev.applicantsCount || 0) + 1 }));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Delete this job?")) return;
    await deleteJob(id);
    navigate(user.role === "admin" ? "/admin" : "/my-jobs");
  };

  if (!job) {
    return (
      <Container className="py-5">
        {error ? <Alert variant="danger">{error}</Alert> : "Loading..."}
      </Container>
    );
  }

  const isOwner = user && (job.postedBy?._id === user._id || job.postedBy === user._id);

  return (
    <Container className="py-4">
      <Link to="/jobs" className="btn btn-sm btn-outline-secondary mb-3">← Back</Link>
      {msg && <Alert variant="success" dismissible onClose={() => setMsg("")}>{msg}</Alert>}
      {error && <Alert variant="danger" dismissible onClose={() => setError("")}>{error}</Alert>}

      <Row className="g-3">
        <Col lg={8}>
          <Card className="shadow-sm">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-start mb-2">
                <div>
                  <h3 className="fw-bold mb-1">{job.title}</h3>
                  <p className="text-muted mb-0">{job.companyName} • {job.location}</p>
                </div>
                <StatusBadge status={job.status} />
              </div>

              <p className="small text-secondary mt-3">
                <strong>Type:</strong> {job.jobType} &nbsp;|&nbsp;
                <strong>Experience:</strong> {job.experienceLevel} &nbsp;|&nbsp;
                <strong>Salary:</strong> {formatSalary(job.salaryMin, job.salaryMax)} &nbsp;|&nbsp;
                <strong>Openings:</strong> {job.openings}
              </p>

              <hr />
              <h6>Description</h6>
              <p style={{ whiteSpace: "pre-line" }}>{job.description}</p>

              {job.skillsRequired?.length > 0 && (
                <>
                  <h6>Skills</h6>
                  <div className="d-flex flex-wrap gap-1">
                    {job.skillsRequired.map((s, i) => (
                      <Badge key={i} bg="light" text="dark" className="border">{s}</Badge>
                    ))}
                  </div>
                </>
              )}
            </Card.Body>
          </Card>
        </Col>

        <Col lg={4}>
          <Card className="shadow-sm">
            <Card.Body className="d-grid gap-2">
              <div className="small text-muted">Applicants: <strong>{job.applicantsCount || 0}</strong></div>
              {!user && <Link to="/login" className="btn btn-primary">Login to Apply</Link>}
              {user?.role === "candidate" && (
                <>
                  <Button variant="primary" disabled={job.status !== "Open"} onClick={() => setShow(true)}>
                    {job.status === "Open" ? "Apply Now" : "Closed"}
                  </Button>
                  <Button variant={isSaved ? "warning" : "outline-secondary"} onClick={handleSave}>
                    {isSaved ? "Saved" : "Save Job"}
                  </Button>
                </>
              )}
              {(isOwner || user?.role === "admin") && (
                <>
                  <Link to={`/applicants/${job._id}`} className="btn btn-primary">View Applicants</Link>
                  {isOwner && <Link to={`/edit-job/${job._id}`} className="btn btn-outline-primary">Edit Job</Link>}
                  <Button variant="outline-danger" onClick={handleDelete}>Delete Job</Button>
                </>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Modal show={show} onHide={() => setShow(false)}>
        <Modal.Header closeButton><Modal.Title>Apply for {job.title}</Modal.Title></Modal.Header>
        <Form onSubmit={handleApply}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Resume (PDF/DOC/DOCX)</Form.Label>
              {user?.resumeUrl && <div className="small text-muted mb-1">Saved: {user.resumeName}</div>}
              <Form.Control type="file" accept=".pdf,.doc,.docx" onChange={(e) => setResume(e.target.files[0])} />
            </Form.Group>
            <Form.Group>
              <Form.Label>Cover Letter</Form.Label>
              <Form.Control as="textarea" rows={3} value={coverLetter} onChange={(e) => setCoverLetter(e.target.value)} />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShow(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Submit</Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
}

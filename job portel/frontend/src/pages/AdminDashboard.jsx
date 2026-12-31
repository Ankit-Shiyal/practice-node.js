import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Container, Row, Col, Card, Tabs, Tab, Table, Button, Badge, Alert } from "react-bootstrap";
import {
  getAdminStats,
  getAdminUsers,
  toggleUserStatus,
  deleteAdminUser,
  getAdminJobs,
  deleteAdminJob,
  getAdminApplications,
} from "../api/adminApi";
import { useAuth } from "../context/AuthContext";
import StatusBadge from "../components/StatusBadge";

export default function AdminDashboard() {
  const { user: admin } = useAuth();
  const [stats, setStats] = useState({});
  const [users, setUsers] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [apps, setApps] = useState([]);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const [s, u, j, a] = await Promise.all([
        getAdminStats(),
        getAdminUsers({ limit: 50 }),
        getAdminJobs({ limit: 50 }),
        getAdminApplications({ limit: 50 }),
      ]);
      setStats(s.totals || {});
      setUsers(u || []);
      setJobs(j || []);
      setApps(a || []);
    } catch (e) {
      setError(e.message);
    }
  };

  useEffect(() => { load(); }, []);

  return (
    <Container className="py-4">
      <h3 className="fw-bold mb-3">Admin Dashboard</h3>
      {error && <Alert variant="danger">{error}</Alert>}

      <Row className="g-3 mb-4">
        <Col md={4}><Card body className="text-center shadow-sm"><h4>{stats.users || 0}</h4><div className="text-muted small">Users</div></Card></Col>
        <Col md={4}><Card body className="text-center shadow-sm"><h4>{stats.jobs || 0}</h4><div className="text-muted small">Jobs</div></Card></Col>
        <Col md={4}><Card body className="text-center shadow-sm"><h4>{stats.applications || 0}</h4><div className="text-muted small">Applications</div></Card></Col>
      </Row>

      <Tabs defaultActiveKey="users" className="mb-3">
        <Tab eventKey="users" title={`Users (${users.length})`}>
          <Table striped bordered hover responsive className="bg-white align-middle">
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td className="text-uppercase small">{u.role}</td>
                  <td><Badge bg={u.isActive ? "success" : "danger"}>{u.isActive ? "Active" : "Blocked"}</Badge></td>
                  <td className="d-flex gap-1">
                    {u._id !== admin?._id && (
                      <>
                        <Button size="sm" variant="outline-warning" onClick={async () => { await toggleUserStatus(u._id); load(); }}>
                          {u.isActive ? "Block" : "Unblock"}
                        </Button>
                        <Button size="sm" variant="outline-danger" onClick={async () => { if (window.confirm("Delete user?")) { await deleteAdminUser(u._id); load(); } }}>
                          Delete
                        </Button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Tab>

        <Tab eventKey="jobs" title={`Jobs (${jobs.length})`}>
          <Table striped bordered hover responsive className="bg-white align-middle">
            <thead><tr><th>Title</th><th>Company</th><th>Location</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              {jobs.map((j) => (
                <tr key={j._id}>
                  <td><Link to={`/jobs/${j._id}`}>{j.title}</Link></td>
                  <td>{j.companyName}</td>
                  <td>{j.location}</td>
                  <td><StatusBadge status={j.status} /></td>
                  <td>
                    <Button size="sm" variant="outline-danger" onClick={async () => { if (window.confirm("Delete job?")) { await deleteAdminJob(j._id); load(); } }}>
                      Delete
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Tab>

        <Tab eventKey="apps" title={`Applications (${apps.length})`}>
          <Table striped bordered hover responsive className="bg-white align-middle">
            <thead><tr><th>Candidate</th><th>Job</th><th>Company</th><th>Status</th></tr></thead>
            <tbody>
              {apps.map((a) => (
                <tr key={a._id}>
                  <td>{a.candidate?.name}</td>
                  <td>{a.job?.title}</td>
                  <td>{a.job?.companyName}</td>
                  <td><StatusBadge status={a.status} /></td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Tab>
      </Tabs>
    </Container>
  );
}

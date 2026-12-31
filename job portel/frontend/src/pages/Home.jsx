import { useEffect, useState } from "react";
import { Container, Row, Col, Form, Button } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import { getAllJobs } from "../api/jobApi";
import JobCard from "../components/JobCard";

export default function Home() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");

  useEffect(() => {
    getAllJobs({ limit: 6 }).then((res) => setJobs(res.data || [])).catch(() => {});
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const qp = new URLSearchParams();
    if (search.trim()) qp.set("search", search.trim());
    if (location.trim()) qp.set("location", location.trim());
    navigate(`/jobs?${qp.toString()}`);
  };

  return (
    <>
      <div className="bg-dark text-white py-5">
        <Container className="text-center">
          <h1 className="fw-bold mb-3">Find Your Next Job</h1>
          <p className="text-light mb-4">Search jobs, upload your resume, and track applications.</p>
          <Form onSubmit={handleSearch} className="row g-2 justify-content-center">
            <Col md={4}>
              <Form.Control placeholder="Job title or skill" value={search} onChange={(e) => setSearch(e.target.value)} />
            </Col>
            <Col md={3}>
              <Form.Control placeholder="Location" value={location} onChange={(e) => setLocation(e.target.value)} />
            </Col>
            <Col md={2}>
              <Button type="submit" variant="primary" className="w-100">Search</Button>
            </Col>
          </Form>
        </Container>
      </div>

      <Container className="py-5">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h4 className="fw-bold mb-0">Latest Jobs</h4>
          <Link to="/jobs" className="btn btn-sm btn-outline-primary">View All</Link>
        </div>
        {jobs.length === 0 ? (
          <div className="alert alert-info">No jobs posted yet.</div>
        ) : (
          <Row className="g-3">
            {jobs.map((job) => (
              <Col md={6} lg={4} key={job._id}><JobCard job={job} /></Col>
            ))}
          </Row>
        )}
      </Container>
    </>
  );
}

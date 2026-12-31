import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Container, Row, Col, Form, Button, Pagination, Alert } from "react-bootstrap";
import { getAllJobs } from "../api/jobApi";
import JobCard from "../components/JobCard";

export default function Jobs() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState({
    search: searchParams.get("search") || "",
    location: searchParams.get("location") || "",
    jobType: searchParams.get("jobType") || "",
    experienceLevel: searchParams.get("experienceLevel") || "",
    minSalary: searchParams.get("minSalary") || "",
    page: Number(searchParams.get("page")) || 1,
  });
  const [jobs, setJobs] = useState([]);
  const [meta, setMeta] = useState({ totalJobs: 0, currentPage: 1, totalPages: 1 });
  const [error, setError] = useState("");

  useEffect(() => {
    const params = { limit: 9, page: filters.page };
    Object.entries(filters).forEach(([k, v]) => {
      if (v && k !== "page") params[k] = v;
    });
    getAllJobs(params)
      .then((res) => {
        setJobs(res.data || []);
        setMeta({
          totalJobs: res.totalJobs || 0,
          currentPage: res.currentPage || 1,
          totalPages: res.totalPages || 1,
        });
        setError("");
      })
      .catch((err) => setError(err.message));
  }, [filters]);

  const setField = (key, value) => {
    const next = { ...filters, [key]: value, page: key === "page" ? value : 1 };
    setFilters(next);
    const qp = new URLSearchParams();
    Object.entries(next).forEach(([k, v]) => {
      if (v && !(k === "page" && v === 1)) qp.set(k, v);
    });
    setSearchParams(qp);
  };

  const reset = () => {
    setFilters({ search: "", location: "", jobType: "", experienceLevel: "", minSalary: "", page: 1 });
    setSearchParams({});
  };

  return (
    <Container className="py-4">
      <h3 className="fw-bold mb-3">Open Jobs ({meta.totalJobs})</h3>
      <Row className="g-3 mb-4 bg-white p-3 border rounded">
        <Col md={3}>
          <Form.Control placeholder="Keyword / Skill" value={filters.search} onChange={(e) => setField("search", e.target.value)} />
        </Col>
        <Col md={2}>
          <Form.Control placeholder="Location" value={filters.location} onChange={(e) => setField("location", e.target.value)} />
        </Col>
        <Col md={2}>
          <Form.Select value={filters.jobType} onChange={(e) => setField("jobType", e.target.value)}>
            <option value="">All Types</option>
            {["Full-Time", "Part-Time", "Contract", "Internship", "Remote"].map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </Form.Select>
        </Col>
        <Col md={2}>
          <Form.Select value={filters.experienceLevel} onChange={(e) => setField("experienceLevel", e.target.value)}>
            <option value="">All Experience</option>
            {["Fresher", "1-3 Years", "3-5 Years", "5+ Years"].map((x) => (
              <option key={x} value={x}>{x}</option>
            ))}
          </Form.Select>
        </Col>
        <Col md={2}>
          <Form.Control type="number" placeholder="Min Salary" value={filters.minSalary} onChange={(e) => setField("minSalary", e.target.value)} />
        </Col>
        <Col md={1}>
          <Button variant="outline-secondary" className="w-100" onClick={reset}>Clear</Button>
        </Col>
      </Row>

      {error && <Alert variant="danger">{error}</Alert>}

      {jobs.length === 0 ? (
        <Alert variant="info">No matching jobs found.</Alert>
      ) : (
        <Row className="g-3">
          {jobs.map((job) => (
            <Col md={6} lg={4} key={job._id}><JobCard job={job} /></Col>
          ))}
        </Row>
      )}

      {meta.totalPages > 1 && (
        <Pagination className="justify-content-center mt-4">
          {Array.from({ length: meta.totalPages }, (_, i) => i + 1).map((n) => (
            <Pagination.Item key={n} active={n === meta.currentPage} onClick={() => setField("page", n)}>
              {n}
            </Pagination.Item>
          ))}
        </Pagination>
      )}
    </Container>
  );
}

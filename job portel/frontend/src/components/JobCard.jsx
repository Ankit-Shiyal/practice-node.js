import { Link } from "react-router-dom";
import { Card, Badge } from "react-bootstrap";
import StatusBadge from "./StatusBadge";

export const formatSalary = (min, max) => {
  if (!min && !max) return "Not disclosed";
  const fmt = (v) => (v >= 100000 ? `₹${(v / 100000).toFixed(1).replace(".0", "")}L` : `₹${v}`);
  return min && max ? `${fmt(min)} - ${fmt(max)} / yr` : `${fmt(max || min)} / yr`;
};

export default function JobCard({ job }) {
  return (
    <Card className="h-100 shadow-sm">
      <Card.Body className="d-flex flex-column">
        <div className="d-flex justify-content-between align-items-start gap-2">
          <div>
            <Card.Title className="mb-1 fs-6 fw-bold">{job.title}</Card.Title>
            <Card.Subtitle className="text-muted small mb-2">{job.companyName}</Card.Subtitle>
          </div>
          <StatusBadge status={job.status} />
        </div>

        <p className="small text-secondary mb-2">
          {job.location} • {job.jobType} • {job.experienceLevel}
        </p>

        <div className="mb-3 d-flex flex-wrap gap-1">
          {job.skillsRequired?.slice(0, 3).map((s, i) => (
            <Badge key={i} bg="light" text="dark" className="border">{s}</Badge>
          ))}
        </div>

        <div className="mt-auto d-flex justify-content-between align-items-center pt-2 border-top">
          <span className="fw-semibold small">{formatSalary(job.salaryMin, job.salaryMax)}</span>
          <Link to={`/jobs/${job._id}`} className="btn btn-sm btn-primary">Details</Link>
        </div>
      </Card.Body>
    </Card>
  );
}

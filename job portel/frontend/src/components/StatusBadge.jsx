import { Badge } from "react-bootstrap";

const COLORS = {
  Open: "success",
  Closed: "danger",
  Applied: "primary",
  Shortlisted: "warning",
  Interview: "info",
  Selected: "success",
  Rejected: "danger",
};

export default function StatusBadge({ status }) {
  return <Badge bg={COLORS[status] || "secondary"}>{status}</Badge>;
}

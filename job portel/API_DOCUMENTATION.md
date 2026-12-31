# JobSpace REST API Documentation

**Base URL:** `http://localhost:5000`  
**Auth Header:** `Authorization: Bearer <token>`

## User Routes (`/user`)
| Method | Endpoint | Auth | Role | Description |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/user/add` | Public | Any | Register candidate, recruiter, or admin (`adminSecret` required for admin) |
| `POST` | `/user/login` | Public | Any | Login with `{ email, password }` |
| `GET` | `/user/authLogin` | Bearer | Any | Get current logged-in user |
| `PATCH` | `/user/update` | Bearer | Any | Update profile (+ optional `ProfilePic`) |
| `POST` | `/user/uploadResume` | Bearer | `candidate` | Upload resume (`resume` PDF/DOC/DOCX) |
| `GET` | `/user/savedJobs` | Bearer | `candidate` | Get candidate's saved jobs |
| `POST` | `/user/savedJobs/:jobId` | Bearer | `candidate` | Save / unsave a job |
| `POST` | `/user/logOut` | Bearer | Any | Logout current device |
| `POST` | `/user/logOutAll` | Bearer | Any | Logout all devices |
| `DELETE` | `/user/deleteUser` | Bearer | Any | Delete own account |

## Job Routes (`/job`)
| Method | Endpoint | Auth | Role | Description |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/job/addJob` | Bearer | `recruiter` | Post a new job |
| `GET` | `/job/getAllJobs` | Public | Any | Search, filter (`location`, `jobType`, `experienceLevel`, `minSalary`, `maxSalary`, `search`), sort & paginate |
| `GET` | `/job/myJobs` | Bearer | `recruiter` | Recruiter's own posted jobs |
| `GET` | `/job/:id` | Public | Any | Single job details |
| `PATCH` | `/job/updateJob/:id` | Bearer | Recruiter owner | Update job |
| `DELETE` | `/job/deleteJob/:id` | Bearer | Owner / `admin` | Soft delete (recruiter) or hard delete (admin) |

## Application Routes (`/application`)
| Method | Endpoint | Auth | Role | Description |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/application/apply/:jobId` | Bearer | `candidate` | Apply with optional `resume` file (or saved profile resume) & `coverLetter` |
| `GET` | `/application/myApplications` | Bearer | `candidate` | Candidate's applications |
| `GET` | `/application/jobApplicants/:jobId` | Bearer | Owner / `admin` | Applicants for a job |
| `PATCH` | `/application/updateStatus/:id` | Bearer | Recruiter owner | Update status (`Applied`, `Shortlisted`, `Interview`, `Selected`, `Rejected`) & `note` |

## Admin Routes (`/admin`)
| Method | Endpoint | Auth | Role | Description |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/admin/dashBordStatics` | Bearer | `admin` | Dashboard aggregation stats |
| `GET` | `/admin/getAll` | Bearer | `admin` | List all users |
| `PATCH` | `/admin/toggleUserStatus/:id` | Bearer | `admin` | Block / unblock user |
| `DELETE` | `/admin/deleteUser/:id` | Bearer | `admin` | Hard delete user |
| `GET` | `/admin/getAllJobs` | Bearer | `admin` | List all jobs |
| `DELETE` | `/admin/deleteJob/:id` | Bearer | `admin` | Hard delete job |
| `GET` | `/admin/getAllApplications` | Bearer | `admin` | List all applications |

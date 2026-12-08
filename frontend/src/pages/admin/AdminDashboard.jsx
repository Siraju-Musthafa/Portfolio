import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FolderKanban,
  Image as ImageIcon,
  Code,
  BriefcaseBusiness,
  GraduationCap,
  Layers,
  Mail,
  LogOut,
  Plus,
  Pencil,
  Trash2,
  X,
  Save,
  RefreshCw,
  Upload,
} from "lucide-react";

import api from "../../api/client";
import "../../styles/Admin.css";

/* ------------------------------------------
   ADMIN SIDEBAR SECTIONS
------------------------------------------ */

const sections = [
  { key: "projects", label: "Projects", icon: FolderKanban },
  { key: "project-images", label: "Project Gallery", icon: ImageIcon },
  { key: "skills", label: "Skills", icon: Code },
  { key: "experience", label: "Experience", icon: BriefcaseBusiness },
  { key: "education", label: "Education", icon: GraduationCap },
  { key: "services", label: "Services", icon: Layers },
  { key: "enquiries", label: "Enquiries", icon: Mail },
];

const field = (name, label, type = "text", extra = {}) => ({
  name,
  label,
  type,
  ...extra,
});

/* ------------------------------------------
   FORM FIELD CONFIGURATION
------------------------------------------ */

const formFields = {
  projects: [
    field("title", "Project title", "text", { required: true }),
    field("short_description", "Short description", "textarea", {
      required: true,
    }),
    field("description", "Full description", "textarea", {
      required: true,
    }),
    field("thumbnail", "Thumbnail image", "file", {
      accept: "image/*",
    }),
    field("banner_image", "Banner image", "file", {
      accept: "image/*",
    }),
    field("preview_video", "Preview video", "file", {
      accept: "video/mp4,video/webm,video/quicktime",
    }),
    field("technologies", "Technologies", "multiselect", {
      source: "skills",
    }),
    field("features", "Features", "textarea"),
    field("challenges", "Challenges", "textarea"),
    field("solutions", "Solutions", "textarea"),
    field("github_url", "GitHub URL", "url"),
    field("live_url", "Live project URL", "url"),
    field("status", "Status", "select", {
      options: [
        { value: "completed", label: "Completed" },
        { value: "ongoing", label: "Ongoing" },
        { value: "planned", label: "Planned" },
      ],
    }),
    field("is_featured", "Featured project", "checkbox"),
    field("is_published", "Published", "checkbox"),
    field("order", "Display order", "number"),
  ],

  "project-images": [
    field("project", "Project", "select", {
      source: "projects",
      required: true,
    }),
    field("image", "Gallery image", "file", {
      accept: "image/*",
      required: true,
    }),
    field("caption", "Image caption"),
    field("order", "Display order", "number"),
  ],

  skills: [
    field("name", "Skill name", "text", { required: true }),
    field("category", "Category", "select", {
      options: [
        { value: "frontend", label: "Frontend Development" },
        { value: "backend", label: "Backend Development" },
        { value: "database", label: "Database" },
        { value: "tools", label: "Tools & Technologies" },
        { value: "other", label: "Other" },
      ],
    }),
    field("icon", "Skill icon", "file", { accept: "image/*" }),
    field("proficiency", "Proficiency (0–100)", "number"),
    field("order", "Display order", "number"),
    field("is_active", "Active", "checkbox"),
  ],

  experience: [
    field("company_name", "Company name", "text", { required: true }),
    field("job_title", "Job title", "text", { required: true }),
    field("employment_type", "Employment type"),
    field("location", "Location"),
    field("start_date", "Start date", "date", { required: true }),
    field("end_date", "End date", "date"),
    field("currently_working", "Currently working", "checkbox"),
    field("description", "Description", "textarea", { required: true }),
    field("company_logo", "Company logo", "file", {
      accept: "image/*",
    }),
    field("order", "Display order", "number"),
    field("is_active", "Active", "checkbox"),
  ],

  education: [
    field("degree", "Degree", "text", { required: true }),
    field("institution", "Institution", "text", { required: true }),
    field("location", "Location"),
    field("start_date", "Start date"),
    field("end_date", "End date"),
    field("currently_studying", "Currently studying", "checkbox"),
    field("description", "Description", "textarea"),
    field("order", "Display order", "number"),
    field("is_active", "Active", "checkbox"),
  ],

  services: [
    field("title", "Service title", "text", { required: true }),
    field("short_description", "Short description", "textarea", {
      required: true,
    }),
    field("description", "Full description", "textarea"),
    field("icon", "Service icon", "file", { accept: "image/*" }),
    field("image", "Service image", "file", { accept: "image/*" }),
    field("order", "Display order", "number"),
    field("is_active", "Active", "checkbox"),
  ],
};

/* ------------------------------------------
   FORM HELPERS
------------------------------------------ */

const emptyForm = (fields) =>
  Object.fromEntries(
    fields.map((item) => [
      item.name,
      item.type === "checkbox"
        ? false
        : item.type === "multiselect"
          ? []
          : item.type === "file"
            ? null
            : "",
    ]),
  );

const getList = (data) => {
  if (Array.isArray(data)) return data;
  return data?.results || [];
};

const isFile = (value) => typeof File !== "undefined" && value instanceof File;

const getErrorMessage = (error) => {
  const data = error.response?.data;

  if (!data) {
    return error.message || "Something went wrong.";
  }

  if (typeof data === "string") {
    return data;
  }

  if (data.detail) {
    return data.detail;
  }

  return Object.entries(data)
    .map(([key, messages]) => {
      const message = Array.isArray(messages)
        ? messages.join(", ")
        : typeof messages === "object"
          ? JSON.stringify(messages)
          : messages;

      return `${key}: ${message}`;
    })
    .join("\n");
};

/* ------------------------------------------
   ADMIN DASHBOARD
------------------------------------------ */

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [active, setActive] = useState("projects");
  const [records, setRecords] = useState([]);

  const [editing, setEditing] = useState(null);
  const [values, setValues] = useState({});

  const [skills, setSkills] = useState([]);
  const [projects, setProjects] = useState([]);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const currentSection = sections.find((section) => section.key === active);

  const fields = formFields[active] || [];

  /* ------------------------------------------
     LOAD CURRENT SECTION RECORDS
  ------------------------------------------ */

  const loadRecords = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get(`admin/${active}/`);
      setRecords(getList(response.data));
    } catch (err) {
      setRecords([]);
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [active]);

  /* ------------------------------------------
     LOAD PROJECT AND SKILL OPTIONS
  ------------------------------------------ */

  const loadOptions = useCallback(async () => {
    try {
      const [skillResponse, projectResponse] = await Promise.all([
        api.get("admin/skills/"),
        api.get("admin/projects/"),
      ]);

      setSkills(getList(skillResponse.data));
      setProjects(getList(projectResponse.data));
    } catch (err) {
      console.error("Unable to load form options:", err);
    }
  }, []);

  useEffect(() => {
    setEditing(null);
    setValues({});
    setNotice("");
    loadRecords();
  }, [loadRecords]);

  useEffect(() => {
    loadOptions();
  }, [loadOptions]);

  /* ------------------------------------------
     CREATE RECORD
  ------------------------------------------ */

  const startCreate = () => {
    if (active === "enquiries") return;

    setEditing("new");
    setValues(emptyForm(fields));
    setError("");
    setNotice("");
  };

  /* ------------------------------------------
     EDIT RECORD
  ------------------------------------------ */

  const startEdit = (record) => {
    const initial = emptyForm(fields);

    fields.forEach((item) => {
      const recordValue = record[item.name];

      if (item.type === "file") {
        // Existing uploaded files stay on the server.
        // A new file is only sent if the user selects one.
        initial[item.name] = null;
      } else if (item.type === "multiselect") {
        initial[item.name] = Array.isArray(recordValue)
          ? recordValue.map((value) =>
              typeof value === "object" ? value.id : value,
            )
          : [];
      } else if (recordValue !== undefined && recordValue !== null) {
        initial[item.name] = recordValue;
      }
    });

    setValues(initial);
    setEditing(record.id);
    setError("");
    setNotice("");
  };

  /* ------------------------------------------
     UPDATE FORM VALUE
  ------------------------------------------ */

  const updateValue = (name, value) => {
    setValues((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  /* ------------------------------------------
     BUILD MULTIPART FORMDATA
  ------------------------------------------ */

  const buildFormData = () => {
    const formData = new FormData();

    fields.forEach((item) => {
      const value = values[item.name];

      // FILE FIELDS
      if (item.type === "file") {
        if (isFile(value)) {
          formData.append(item.name, value);
        }

        return;
      }

      // MULTIPLE TECHNOLOGIES
      if (item.type === "multiselect") {
        (value || []).forEach((id) => {
          formData.append(item.name, String(id));
        });

        return;
      }

      // NUMBER FIELDS
      if (item.type === "number") {
        if (value !== "" && value !== null && value !== undefined) {
          const numberValue = Number(value);

          if (Number.isFinite(numberValue)) {
            formData.append(item.name, String(numberValue));
          }
        }

        return;
      }

      // CHECKBOX FIELDS
      if (item.type === "checkbox") {
        formData.append(item.name, value ? "true" : "false");
        return;
      }

      // OTHER TEXT / SELECT / DATE FIELDS
      if (value !== null && value !== undefined && value !== "") {
        formData.append(item.name, String(value));
      }
    });

    return formData;
  };

  /* ------------------------------------------
     SAVE RECORD
  ------------------------------------------ */

  const saveRecord = async (event) => {
    event.preventDefault();

    setError("");
    setNotice("");

    const formData = buildFormData();

    setSaving(true);

    try {
      if (editing === "new") {
        await api.post(`admin/${active}/`, formData);
        setNotice("Record created successfully.");
      } else {
        await api.patch(`admin/${active}/${editing}/`, formData);
        setNotice("Record updated successfully.");
      }

      setEditing(null);
      setValues({});

      await loadRecords();
      await loadOptions();
    } catch (err) {
      console.error("Save error:", err.response?.data || err);
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  /* ------------------------------------------
     DELETE RECORD
  ------------------------------------------ */

  const deleteRecord = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this record?",
    );

    if (!confirmed) return;

    setError("");
    setNotice("");

    try {
      await api.delete(`admin/${active}/${id}/`);

      setNotice("Record deleted successfully.");

      await loadRecords();
      await loadOptions();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  /* ------------------------------------------
     MARK ENQUIRY AS READ
  ------------------------------------------ */

  const markAsRead = async (record) => {
    try {
      await api.patch(`admin/enquiries/${record.id}/`, {
        is_read: true,
      });

      setNotice("Enquiry marked as read.");
      await loadRecords();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  /* ------------------------------------------
     LOGOUT
  ------------------------------------------ */

  const logout = () => {
    localStorage.removeItem("adminAccess");
    localStorage.removeItem("adminRefresh");
    localStorage.removeItem("adminUser");

    navigate("/admin/login", { replace: true });
  };

  /* ------------------------------------------
     RECORD DISPLAY HELPERS
  ------------------------------------------ */

  const getTitle = (record) =>
    record.title ||
    record.name ||
    record.degree ||
    record.job_title ||
    record.company_name ||
    record.caption ||
    record.subject ||
    `Record #${record.id}`;

  const getSubtitle = (record) =>
    record.short_description ||
    record.institution ||
    record.email ||
    record.category ||
    record.location ||
    record.caption ||
    "";

  /* ------------------------------------------
     FORM FIELD RENDERING
  ------------------------------------------ */

  const renderField = (item) => {
    const value = values[item.name];

    // CHECKBOX
    if (item.type === "checkbox") {
      return (
        <label className="admin-checkbox-field" key={item.name}>
          <input
            type="checkbox"
            checked={Boolean(value)}
            onChange={(event) => updateValue(item.name, event.target.checked)}
          />
          <span>{item.label}</span>
        </label>
      );
    }

    // MULTISELECT
    if (item.type === "multiselect") {
      return (
        <label className="admin-form-field" key={item.name}>
          <span>{item.label}</span>

          <select
            multiple
            value={(value || []).map(String)}
            onChange={(event) =>
              updateValue(
                item.name,
                Array.from(
                  event.target.selectedOptions,
                  (option) => option.value,
                ),
              )
            }
          >
            {skills.map((skill) => (
              <option key={skill.id} value={skill.id}>
                {skill.name}
              </option>
            ))}
          </select>

          <small>
            Hold Ctrl (Windows) or Command (Mac) to select multiple.
          </small>
        </label>
      );
    }

    // SELECT
    if (item.type === "select") {
      let options = item.options || [];

      if (item.source === "projects") {
        options = projects.map((project) => ({
          value: project.id,
          label: project.title,
        }));
      }

      return (
        <label className="admin-form-field" key={item.name}>
          <span>{item.label}</span>

          <select
            required={item.required}
            value={value ?? ""}
            onChange={(event) => updateValue(item.name, event.target.value)}
          >
            <option value="">Select {item.label}</option>

            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      );
    }

    // FILE UPLOAD
    if (item.type === "file") {
      return (
        <label className="admin-form-field" key={item.name}>
          <span>{item.label}</span>

          <div className="admin-file-input">
            <Upload size={18} />

            <input
              type="file"
              accept={item.accept}
              required={item.required && editing === "new"}
              onChange={(event) => {
                const selectedFile = event.target.files?.[0] || null;

                if (!selectedFile) {
                  updateValue(item.name, null);
                  return;
                }

                if (item.name === "preview_video") {
                  const allowedTypes = [
                    "video/mp4",
                    "video/webm",
                    "video/quicktime",
                  ];

                  if (!allowedTypes.includes(selectedFile.type)) {
                    setError("Please upload an MP4, WEBM, or MOV video.");
                    event.target.value = "";
                    return;
                  }

                  const maxSize = 50 * 1024 * 1024;

                  if (selectedFile.size > maxSize) {
                    setError("Video size must be below 50 MB.");
                    event.target.value = "";
                    return;
                  }
                }

                setError("");
                updateValue(item.name, selectedFile);
              }}
            />
          </div>

          {isFile(value) && <small>Selected: {value.name}</small>}

          {editing !== "new" && !isFile(value) && (
            <small>
              Existing file will be kept unless you choose a replacement.
            </small>
          )}
        </label>
      );
    }

    // TEXTAREA
    if (item.type === "textarea") {
      return (
        <label className="admin-form-field admin-form-full" key={item.name}>
          <span>{item.label}</span>

          <textarea
            rows={4}
            required={item.required}
            value={value ?? ""}
            onChange={(event) => updateValue(item.name, event.target.value)}
          />
        </label>
      );
    }

    // TEXT, URL, DATE, NUMBER
    return (
      <label className="admin-form-field" key={item.name}>
        <span>{item.label}</span>

        <input
          type={item.type}
          required={item.required}
          min={item.type === "number" ? 0 : undefined}
          value={value ?? ""}
          onChange={(event) => updateValue(item.name, event.target.value)}
        />
      </label>
    );
  };

  /* ------------------------------------------
     DASHBOARD UI
  ------------------------------------------ */

  return (
    <div className="admin-layout">
      {/* SIDEBAR */}
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <span className="admin-brand-mark">S.</span>

          <div>
            <strong>SIRAJUL</strong>
            <small>ADMIN PANEL</small>
          </div>
        </div>

        <p className="admin-nav-label">WORKSPACE</p>

        <nav className="admin-nav">
          {sections.map((section) => {
            const Icon = section.icon;

            return (
              <button
                key={section.key}
                type="button"
                className={active === section.key ? "active" : ""}
                onClick={() => setActive(section.key)}
              >
                <Icon size={18} />
                <span>{section.label}</span>
                {active === section.key && <i />}
              </button>
            );
          })}
        </nav>

        <button type="button" className="admin-logout" onClick={logout}>
          <LogOut size={18} />
          <span>Log out</span>
        </button>
      </aside>

      {/* MAIN CONTENT */}
      <main className="admin-main">
        <header className="admin-header">
          <div>
            <p className="admin-eyebrow">PORTFOLIO MANAGEMENT</p>
            <h1>Dashboard</h1>
          </div>

          <div className="admin-header-right">
            <span className="admin-status-dot" />
            ADMIN ACCESS
          </div>
        </header>

        {/* WELCOME */}
        <section className="admin-welcome">
          <div>
            <p>YOUR WORKSPACE</p>
            <h2>Manage your {currentSection.label.toLowerCase()}.</h2>
            <span>
              Add, update and organize the content displayed on your portfolio.
            </span>
          </div>

          {active !== "enquiries" && (
            <button
              type="button"
              className="admin-primary-btn"
              onClick={startCreate}
            >
              <Plus size={18} />
              ADD NEW
            </button>
          )}
        </section>

        {/* STATS */}
        <div className="admin-stats-row">
          <div className="admin-stat-card">
            <span>TOTAL {active.toUpperCase()}</span>
            <strong>{String(records.length).padStart(2, "0")}</strong>
          </div>

          <div className="admin-stat-card">
            <span>SECTION</span>
            <strong>{currentSection.label}</strong>
          </div>
        </div>

        {/* NOTIFICATIONS */}
        {notice && <p className="admin-success">{notice}</p>}

        {error && <pre className="admin-error">{error}</pre>}

        {/* CREATE / EDIT FORM */}
        {editing !== null && (
          <section className="admin-editor">
            <div className="admin-editor-heading">
              <div>
                <p className="admin-eyebrow">CONTENT EDITOR</p>

                <h2>
                  {editing === "new" ? "Create" : "Edit"}{" "}
                  {active === "project-images"
                    ? "Gallery image"
                    : currentSection.label}
                </h2>
              </div>

              <button
                type="button"
                className="admin-icon-btn"
                onClick={() => setEditing(null)}
                aria-label="Close editor"
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={saveRecord}
              className="admin-form-grid"
              encType="multipart/form-data"
            >
              {fields.map(renderField)}

              <div className="admin-editor-actions admin-form-full">
                <button
                  type="button"
                  className="admin-secondary-btn"
                  onClick={() => setEditing(null)}
                  disabled={saving}
                >
                  CANCEL
                </button>

                <button
                  className="admin-primary-btn"
                  type="submit"
                  disabled={saving}
                >
                  <Save size={17} />
                  {saving ? "SAVING..." : "SAVE"}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* RECORD LIST */}
        <section className="admin-records">
          <div className="admin-records-heading">
            <div>
              <h2>{currentSection.label}</h2>
              <p>{records.length} records available</p>
            </div>

            <button
              type="button"
              className="admin-refresh-btn"
              onClick={loadRecords}
              disabled={loading}
            >
              <RefreshCw size={16} />
              REFRESH
            </button>
          </div>

          {loading ? (
            <p className="admin-empty">Loading records...</p>
          ) : records.length === 0 ? (
            <div className="admin-empty">
              <currentSection.icon size={30} />
              <p>No records found.</p>

              {active !== "enquiries" && (
                <button type="button" onClick={startCreate}>
                  Add your first record
                </button>
              )}
            </div>
          ) : (
            <div className="admin-record-list">
              {records.map((record) => (
                <article className="admin-record" key={record.id}>
                  <div className="admin-record-number">
                    #{String(record.id).padStart(3, "0")}
                  </div>

                  <div className="admin-record-info">
                    <h3>{getTitle(record)}</h3>
                    <p>{getSubtitle(record)}</p>

                    {active === "projects" && (
                      <div className="admin-project-meta">
                        <span>{record.status}</span>

                        {record.is_featured && <span>FEATURED</span>}

                        {record.is_published ? (
                          <span>PUBLISHED</span>
                        ) : (
                          <span>DRAFT</span>
                        )}
                      </div>
                    )}

                    {active === "project-images" && (
                      <p>Project ID: {record.project}</p>
                    )}

                    {active === "enquiries" && (
                      <div className="admin-enquiry-message">
                        <strong>Message:</strong> {record.message}
                        <small>
                          {record.created_at
                            ? new Date(record.created_at).toLocaleString()
                            : ""}
                        </small>
                      </div>
                    )}
                  </div>

                  <div className="admin-record-actions">
                    {active === "enquiries" ? (
                      <>
                        <span className={record.is_read ? "read" : "unread"}>
                          {record.is_read ? "READ" : "NEW"}
                        </span>

                        {!record.is_read && (
                          <button
                            type="button"
                            onClick={() => markAsRead(record)}
                            title="Mark as read"
                          >
                            <Mail size={17} />
                          </button>
                        )}
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => startEdit(record)}
                        title="Edit record"
                      >
                        <Pencil size={17} />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => deleteRecord(record.id)}
                      title="Delete record"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

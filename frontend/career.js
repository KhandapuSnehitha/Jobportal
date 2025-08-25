const API_URL = "http://localhost:3000/api/jobs";

document.addEventListener("DOMContentLoaded", loadJobs);

const form = document.getElementById("jobForm");

// Use a flag to know if we are editing or adding
let editingJobId = null;

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const job = {
    title: document.getElementById("title").value.trim(),
    description: document.getElementById("description").value.trim(),
    location: document.getElementById("location").value.trim(),
  };

  if (!job.title || !job.description || !job.location) {
    alert("Please fill in all fields");
    return;
  }

  try {
    let response;

    if (editingJobId) {
      // Edit mode: update job
      response = await fetch(`${API_URL}/${editingJobId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(job),
      });
    } else {
      // Add mode: create new job
      response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(job),
      });
    }

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || "Failed to save job");
    }

    form.reset();
    editingJobId = null;
    form.querySelector("button[type=submit]").textContent = "Add Job";

    loadJobs();
  } catch (error) {
    alert("Error: " + error.message);
    console.error("Error saving job:", error);
  }
});

async function loadJobs() {
  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error("Failed to load jobs");

    const jobs = await res.json();

    const jobsList = document.getElementById("jobsList");
    jobsList.innerHTML = "";

    jobs.forEach((job) => {
      const div = document.createElement("div");
      div.className = "job-card";
      div.innerHTML = `
        <h3>${job.title}</h3>
        <p>${job.description}</p>
        <p><b>Location:</b> ${job.location}</p>
        <button onclick="startEditJob(${job.id}, '${escapeJS(job.title)}', '${escapeJS(job.description)}', '${escapeJS(job.location)}')">Edit</button>
        <button onclick="deleteJob(${job.id})">Delete</button>
      `;
      jobsList.appendChild(div);
    });
  } catch (error) {
    alert("Error loading jobs: " + error.message);
    console.error("Error loading jobs:", error);
  }
}

async function deleteJob(id) {
  if (!confirm("Are you sure you want to delete this job?")) return;

  try {
    const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Failed to delete job");

    loadJobs();
  } catch (error) {
    alert("Error deleting job: " + error.message);
    console.error("Error deleting job:", error);
  }
}

function startEditJob(id, title, description, location) {
  editingJobId = id;

  document.getElementById("title").value = title;
  document.getElementById("description").value = description;
  document.getElementById("location").value = location;

  form.querySelector("button[type=submit]").textContent = "Update Job";
}

// Utility to escape quotes and special chars in JS string in HTML
function escapeJS(str) {
  return str.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/"/g, '\\"').replace(/\n/g, '\\n');
}


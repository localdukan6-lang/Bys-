
const API = "https://bys-9pma.onrender.com";

// ==========================================
// CURRENT YEAR
// ==========================================

const yearElement = document.getElementById("year");

if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
}


// ==========================================
// QUALIFICATION CATEGORIES
// ==========================================

const categories = [

    { id: "jobList10th", names: ["10th", "10th pass", "matric", "high school"] },

    { id: "jobList12th", names: ["12th", "12th pass", "intermediate", "inter"] },

    { id: "jobListITI", names: ["iti", "industrial training institute"] },

    { id: "jobListDiploma", names: ["diploma", "polytechnic"] },

    { id: "jobListUneducated", names: ["uneducated", "no qualification", "illiterate", "अनपढ़", "अशिक्षित"] },

    { id: "jobListGraduate", names: ["graduate", "graduation", "graduated"] },

    { id: "jobListBSc", names: ["b.sc", "bsc", "bachelor of science"] },

    { id: "jobListBCom", names: ["b.com", "bcom", "bachelor of commerce"] },

    { id: "jobListBA", names: ["b.a", "ba", "bachelor of arts"] },

    { id: "jobListBTech", names: ["b.tech", "btech", "bachelor of technology"] },

    { id: "jobListPostGraduate", names: ["post graduate", "postgraduate", "pg", "master"] },

    { id: "jobListOther", names: ["other", "any qualification", "all qualification"] }

];


// ==========================================
// HTML ESCAPE
// ==========================================

function esc(value = "") {

    return String(value).replace(/[&<>"']/g, char => ({

        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"

    }[char]));

}


// ==========================================
// NORMALIZE TEXT
// ==========================================

function normalize(value) {

    return String(value || "")
        .trim()
        .toLowerCase()
        .replace(/\s+/g, " ");

}


// ==========================================
// JOB DATE
// ==========================================

function getJobDate(job) {

    const date = job.createdAt || job.updatedAt || job.date || "";

    const parsed = new Date(date).getTime();

    return Number.isFinite(parsed) ? parsed : 0;

}


// ==========================================
// JOB CATEGORY TYPE
// ==========================================

function getJobType(job) {

    return normalize(job.category);

}


// ==========================================
// CHECK GOVERNMENT JOB
// ==========================================

function isGovernmentJob(job) {

    const category = getJobType(job);

    return (
        category === "government" ||
        category === "govt" ||
        category === "gov" ||
        category === "सरकारी" ||
        category === "सरकारी नौकरी"
    );

}


// ==========================================
// CHECK PRIVATE JOB
// ==========================================

function isPrivateJob(job) {

    const category = getJobType(job);

    return (
        category === "private" ||
        category === "private job" ||
        category === "प्राइवेट" ||
        category === "प्राइवेट नौकरी"
    );

}


// ==========================================
// JOB CARD DESIGN
// ==========================================

function jobCard(job) {

    const id = job._id || "";

    const category = job.category || "Job";

    const status = job.status || "Available";

    return `

        <div class="job-link">

            <a href="job.html?id=${encodeURIComponent(id)}">

                <strong>
                    ${esc(job.title || "Untitled Job")}
                </strong>

            </a>

            <span class="job-meta">

                <span class="badge">
                    ${esc(category)}
                </span>

                <span class="badge">
                    ${esc(status)}
                </span>

                ${job.qualification ? `

                    <span class="badge">
                        ${esc(job.qualification)}
                    </span>

                ` : ""}

                ${job.lastDate ? `

                    <span>
                        Last Date: ${esc(job.lastDate)}
                    </span>

                ` : ""}

            </span>

        </div>

    `;

}


// ==========================================
// SHOW MESSAGE
// ==========================================

function showMessage(id, message) {

    const element = document.getElementById(id);

    if (!element) return;

    element.innerHTML = `
        <p class="empty">${esc(message)}</p>
    `;

}


// ==========================================
// QUALIFICATION MATCHING
// ==========================================

function matchesQualification(job, category) {

    const qualification = normalize(job.qualification);

    const names = category.names.map(normalize);

    if (!qualification) return false;

    return names.some(name =>

        qualification === name ||
        qualification.includes(name) ||
        name.includes(qualification)

    );

}


// ==========================================
// DISPLAY JOBS IN BOX
// ==========================================

function displayJobs(elementId, jobs, emptyMessage) {

    const element = document.getElementById(elementId);

    if (!element) return;

    if (!jobs.length) {

        showMessage(elementId, emptyMessage);

        return;

    }

    element.innerHTML = jobs.map(jobCard).join("");

}


// ==========================================
// DISPLAY LATEST JOBS
// ==========================================

function displayLatestJobs(jobs) {

    displayJobs(
        "jobListLatest",
        jobs,
        "No latest jobs available right now."
    );

}


// ==========================================
// DISPLAY GOVERNMENT JOBS
// ==========================================

function displayGovernmentJobs(jobs) {

    const governmentJobs = jobs.filter(isGovernmentJob);

    displayJobs(
        "jobListGovernment",
        governmentJobs,
        "No Government Jobs available right now."
    );

}


// ==========================================
// DISPLAY PRIVATE JOBS
// ==========================================

function displayPrivateJobs(jobs) {

    const privateJobs = jobs.filter(isPrivateJob);

    displayJobs(
        "jobListPrivate",
        privateJobs,
        "No Private Jobs available right now."
    );

}


// ==========================================
// DISPLAY QUALIFICATION JOBS
// ==========================================

function displayQualificationJobs(jobs) {

    categories.forEach(category => {

        const matchedJobs = jobs.filter(job =>

            matchesQualification(job, category)

        );

        displayJobs(
            category.id,
            matchedJobs,
            "No jobs available right now."
        );

    });

}


// ==========================================
// LOADING ALL BOXES
// ==========================================

function showAllLoading() {

    showMessage("jobListLatest", "Loading Latest Jobs...");

    showMessage("jobListGovernment", "Loading Government Jobs...");

    showMessage("jobListPrivate", "Loading Private Jobs...");

    categories.forEach(category => {

        showMessage(category.id, "Loading jobs...");

    });

}


// ==========================================
// ERROR IN ALL BOXES
// ==========================================

function showAllErrors(message) {

    showMessage("jobListLatest", message);

    showMessage("jobListGovernment", message);

    showMessage("jobListPrivate", message);

    categories.forEach(category => {

        showMessage(category.id, message);

    });

}


// ==========================================
// MAIN API FUNCTION
// ==========================================

let isLoading = false;

async function loadJobs() {

    if (isLoading) return;

    isLoading = true;

    const searchInput = document.getElementById("searchInput");

    const categoryFilter = document.getElementById("categoryFilter");

    const q = searchInput
        ? searchInput.value.trim()
        : "";

    const selectedCategory = categoryFilter
        ? categoryFilter.value
        : "";

    const params = new URLSearchParams();

    if (q) {
        params.set("q", q);
    }

    // Fetch all jobs so Government and Private
    // boxes remain independent of the category filter.
    // Search query is still sent to the API.

    if (q) {
        // q already included above
    }

    showAllLoading();

    try {

        const url = `${API}/api/jobs?${params.toString()}`;

        const res = await fetch(url, {
            method: "GET",
            headers: {
                "Accept": "application/json"
            }
        });

        if (!res.ok) {

            throw new Error("Could not load jobs. Server error: " + res.status);

        }

        const response = await res.json();

        // Support either an array or common API response objects.

        let jobs = Array.isArray(response)
            ? response
            : Array.isArray(response.jobs)
                ? response.jobs
                : Array.isArray(response.data)
                    ? response.data
                    : null;

        if (!jobs) {

            throw new Error("Invalid jobs data received from server.");

        }

        // Remove invalid records.

        jobs = jobs.filter(job => job && typeof job === "object");

        // Sort newest first.

        jobs.sort((a, b) => getJobDate(b) - getJobDate(a));

        // Apply selected category to qualification
        // and latest display only if user selected one.

        const filteredJobs = selectedCategory
            ? jobs.filter(job =>
                normalize(job.category) === normalize(selectedCategory)
            )
            : jobs;

        // DISPLAY ALL JOBS

        displayLatestJobs(filteredJobs);

        // GOVERNMENT BOX

        displayGovernmentJobs(filteredJobs);

        // PRIVATE BOX

        displayPrivateJobs(filteredJobs);

        // QUALIFICATION BOXES

        displayQualificationJobs(filteredJobs);

    }

    catch (error) {

        console.error("Job Loading Error:", error);

        showAllErrors(
            error.message || "Unable to load jobs. Please try again later."
        );

    }

    finally {

        isLoading = false;

    }

}


// ==========================================
// SEARCH BUTTON
// ==========================================

const searchBtn = document.getElementById("searchBtn");

if (searchBtn) {

    searchBtn.addEventListener("click", () => {

        loadJobs();

    });

}


// ==========================================
// ENTER KEY SEARCH
// ==========================================

const searchInput = document.getElementById("searchInput");

if (searchInput) {

    searchInput.addEventListener("keydown", event => {

        if (event.key === "Enter") {

            loadJobs();

        }

    });

}


// ==========================================
// CATEGORY FILTER
// ==========================================

const categoryFilter = document.getElementById("categoryFilter");

if (categoryFilter) {

    categoryFilter.addEventListener("change", () => {

        loadJobs();

    });

}


// ==========================================
// INITIAL LOAD
// ==========================================

loadJobs();


// ==========================================
// AUTO REFRESH EVERY 5 MINUTES
// ==========================================

setInterval(() => {

    loadJobs();

}, 5 * 60 * 1000);

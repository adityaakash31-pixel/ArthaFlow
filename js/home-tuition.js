
"use strict";

/* =====================================
   HOME TUITION MANAGER - STEP 1
   STUDENT MANAGEMENT
===================================== */

const STORAGE_KEY = "arthaflow_home_tuition_students_v2";

let homeTuitionStudents = [];
let messageTimeout = null;

const $ = id => document.getElementById(id);

function loadStudents() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        const data = saved ? JSON.parse(saved) : [];
        homeTuitionStudents = Array.isArray(data) ? data : [];
    } catch (error) {
        homeTuitionStudents = [];
        showMessage("Unable to load student data.");
    }

    renderStudents();
    updateDashboard();
}

function saveStudents() {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(homeTuitionStudents)
    );

    renderStudents();
    updateDashboard();
}

function showMessage(message) {
    const box = $("appMessage");
    box.textContent = message;
    box.classList.add("show");

    clearTimeout(messageTimeout);
    messageTimeout = setTimeout(() => {
        box.classList.remove("show");
    }, 2500);
}

function openModal(id) {
    $(id).classList.add("show");
}

function closeModal(id) {
    $(id).classList.remove("show");
}

function getStudent(id) {
    return homeTuitionStudents.find(
        student => String(student.id) === String(id)
    );
}

function updateDashboard() {
    const visible = homeTuitionStudents.filter(
        student => student.status !== "Deleted"
    );

    $("totalStudents").textContent = visible.length;

    $("activeStudents").textContent =
        visible.filter(s => s.status === "Active").length;

    $("inactiveStudents").textContent =
        visible.filter(s => s.status === "Inactive").length;

    $("archivedStudents").textContent =
        visible.filter(s => s.status === "Archived").length;
}

/* =====================================
   STUDENT FORM
===================================== */

function updateFeeFields() {
    const type = $("feeType").value;

    $("feeAmountLabel").textContent =
        type === "Per Class"
            ? "Fee Per Class (₹) *"
            : type === "Yearly"
                ? "Yearly Fee (₹) *"
                : "Monthly Fee (₹) *";

    $("dueDayGroup").classList.toggle(
        "hidden",
        type === "Per Class"
    );

    $("dueDayLabel").textContent =
        type === "Yearly"
            ? "Yearly Due Day"
            : "Monthly Due Day";
}

function updateStatusFields() {
    const inactive = $("studentStatus").value === "Inactive";

    $("leaveDateGroup").classList.toggle(
        "hidden",
        !inactive
    );
}

function resetStudentForm() {
    $("studentForm").reset();
    $("studentId").value = "";
    $("formTitle").textContent = "Add Student";

    $("joiningDate").value =
        new Date().toISOString().slice(0, 10);

    $("feeType").value = "Monthly";
    $("dueDay").value = 10;
    $("studentStatus").value = "Active";
    $("leaveDate").value = "";

    updateFeeFields();
    updateStatusFields();
}

function openAddStudentForm() {
    resetStudentForm();
    openModal("studentModal");
}

function editStudent(id) {
    const student = getStudent(id);
    if (!student) return;

    $("studentId").value = student.id;
    $("studentName").value = student.name || "";
    $("className").value = student.className || "";
    $("mobile").value = student.mobile || "";
    $("subject").value = student.subject || "";
    $("joiningDate").value = student.joiningDate || "";
    $("feeType").value = student.feeType || "Monthly";
    $("feeAmount").value = student.feeAmount ?? "";
    $("dueDay").value = student.dueDay || 10;

    $("studentStatus").value =
        student.status === "Inactive" ? "Inactive" : "Active";

    $("leaveDate").value = student.leaveDate || "";

    $("formTitle").textContent = "Edit Student";

    updateFeeFields();
    updateStatusFields();
    openModal("studentModal");
}


function isValidDate(value) {
    if (!value) return false;

    const parts = value.split("-").map(Number);

    if (parts.length !== 3) return false;

    const [year, month, day] = parts;

    const date = new Date(Date.UTC(year, month - 1, day));

    return (
        date.getUTCFullYear() === year &&
        date.getUTCMonth() === month - 1 &&
        date.getUTCDate() === day
    );
}


$("studentForm").addEventListener("submit", function(event) {
    event.preventDefault();

    const id = $("studentId").value;
    const name = $("studentName").value.trim();
    const className = $("className").value.trim();
    const mobile = $("mobile").value.trim();
    const subject = $("subject").value.trim();
    const joiningDate = $("joiningDate").value;
    const feeType = $("feeType").value;
    const feeAmount = Number($("feeAmount").value);
    const dueDay = Number($("dueDay").value);
    const status = $("studentStatus").value;
    const leaveDate = $("leaveDate").value;

    if (!name || !className || !isValidDate(joiningDate)) {
        showMessage("Please enter valid student details.");
        return;
    }

    if (!["Monthly", "Yearly", "Per Class"].includes(feeType)) {
        showMessage("Please select a valid fee type.");
        return;
    }

    if (!Number.isFinite(feeAmount) || feeAmount <= 0) {
        showMessage("Please enter a fee amount greater than zero.");
        return;
    }

    if (feeType !== "Per Class" &&
        (!Number.isInteger(dueDay) || dueDay < 1 || dueDay > 31)) {
        showMessage("Due day must be between 1 and 31.");
        return;
    }

    if (status === "Inactive") {
        if (!isValidDate(leaveDate)) {
            showMessage("Please enter the leave date.");
            return;
        }

        if (leaveDate < joiningDate) {
            showMessage("Leave date cannot be before joining date.");
            return;
        }
    }

    const existing = id ? getStudent(id) : null;

    const studentData = {
        ...(existing || {}),
        id: existing ? existing.id : Date.now(),
        name,
        className,
        mobile,
        subject,
        joiningDate,
        leaveDate: status === "Inactive" ? leaveDate : "",
        feeType,
        feeAmount,
        dueDay: feeType === "Per Class" ? null : dueDay,
        status,
        payments: existing?.payments || [],
        classRecords: existing?.classRecords || [],
        createdAt: existing?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };

    if (existing) {
        const index = homeTuitionStudents.findIndex(
            s => String(s.id) === String(id)
        );
        homeTuitionStudents[index] = studentData;
        showMessage("Student updated successfully.");
    } else {
        homeTuitionStudents.unshift(studentData);
        showMessage("Student added successfully.");
    }

    saveStudents();
    closeModal("studentModal");
});

/* =====================================
   STUDENT LIST & SEARCH
===================================== */

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function renderStudents() {
    const list = $("studentList");
    const empty = $("emptyMessage");

    const filter = $("studentFilter").value;
    const query = $("studentSearch").value.trim().toLowerCase();

    let students = homeTuitionStudents.filter(student => {
        if (filter === "All") return true;
        return student.status === filter;
    });

    students = students.filter(student => {
        const searchable = [
            student.name,
            student.className,
            student.mobile,
            student.subject
        ].join(" ").toLowerCase();

        return searchable.includes(query);
    });

    list.innerHTML = "";

    empty.style.display = students.length ? "none" : "block";

    if (!students.length) {
        empty.textContent = filter === "Deleted"
            ? "Recycle Bin is empty."
            : "No students found.";
        return;
    }

    students.forEach(student => {
        const card = document.createElement("article");
        card.className = "student-card";

        const status = student.status || "Active";

        let actions = "";

        if (status === "Deleted") {
            actions = `
                <button data-action="restore" data-id="${student.id}">
                    Restore
                </button>
            `;
        } else if (status === "Archived") {
            actions = `
                <button data-action="restore" data-id="${student.id}">
                    Restore
                </button>
                <button class="danger-btn"
                    data-action="delete" data-id="${student.id}">
                    Delete
                </button>
            `;
        } else {
            actions = `
                <button data-action="profile" data-id="${student.id}">
                    Profile
                </button>
                <button data-action="edit" data-id="${student.id}">
                    Edit
                </button>
                <button data-action="toggle" data-id="${student.id}">
                    ${status === "Active" ? "Mark Inactive" : "Mark Active"}
                </button>
                <button data-action="archive" data-id="${student.id}">
                    Archive
                </button>
                <button class="danger-btn"
                    data-action="delete" data-id="${student.id}">
                    Delete
                </button>
            `;
        }

        card.innerHTML = `
            <div class="student-card-top">
                <div>
                    <h4>${escapeHTML(student.name)}</h4>
                    <div class="student-meta">
                        Class: ${escapeHTML(student.className)}<br>
                        Mobile: ${escapeHTML(student.mobile || "Not added")}<br>
                        Fee Type: ${escapeHTML(student.feeType || "Monthly")}<br>
                        Fee Amount: ₹${Number(student.feeAmount || 0).toLocaleString("en-IN")}<br>
                        Joining Date: ${escapeHTML(student.joiningDate || "-")}
                        ${student.leaveDate
                            ? `<br>Leave Date: ${escapeHTML(student.leaveDate)}`
                            : ""}
                    </div>
                </div>
                <span class="status ${escapeHTML(status)}">
                    ${escapeHTML(status)}
                </span>
            </div>
            <div class="card-actions">${actions}</div>
        `;

        list.appendChild(card);
    });
}

/* =====================================
   PROFILE
===================================== */

function viewStudentProfile(id) {
    const student = getStudent(id);
    if (!student) return;

    const fields = [
        ["Student Name", student.name],
        ["Class", student.className],
        ["Mobile Number", student.mobile || "-"],
        ["Subject", student.subject || "-"],
        ["Joining Date", student.joiningDate],
        ["Leave Date", student.leaveDate || "-"],
        ["Fee Type", student.feeType],
        ["Fee Amount", "₹" + Number(student.feeAmount || 0).toLocaleString("en-IN")],
        ["Due Day", student.dueDay || "Not applicable"],
        ["Status", student.status]
    ];

    $("profileContent").innerHTML = fields.map(([label, value]) => `
        <div class="profile-row">
            <strong>${escapeHTML(label)}</strong>
            ${escapeHTML(value)}
        </div>
    `).join("");

    openModal("profileModal");
}

/* =====================================
   STATUS, ARCHIVE, DELETE & RESTORE
===================================== */

function toggleStudentStatus(id) {
    const student = getStudent(id);
    if (!student) return;

    if (student.status === "Active") {
        const today = new Date().toISOString().slice(0, 10);

        student.status = "Inactive";
        student.leaveDate = today;
    } else if (student.status === "Inactive") {
        student.status = "Active";
        student.leaveDate = "";
    }

    student.updatedAt = new Date().toISOString();
    saveStudents();
    showMessage("Student status updated.");
}

function archiveStudent(id) {
    const student = getStudent(id);
    if (!student) return;

    if (!confirm("Move this student to Archived Students?")) return;

    student.statusBeforeArchive = student.status;
    student.status = "Archived";
    student.updatedAt = new Date().toISOString();

    saveStudents();
    showMessage("Student archived.");
}

function restoreStudent(id) {
    const student = getStudent(id);
    if (!student) return;

    if (student.status === "Deleted") {
        student.status = student.statusBeforeDelete || "Active";
        delete student.statusBeforeDelete;
    } else if (student.status === "Archived") {
        student.status = student.statusBeforeArchive || "Active";
        delete student.statusBeforeArchive;
    }

    student.updatedAt = new Date().toISOString();
    saveStudents();
    showMessage("Student restored.");
}

function deleteStudent(id) {
    const student = getStudent(id);
    if (!student) return;

    if (!confirm(
        "Move this student to Recycle Bin? You can restore them later."
    )) return;

    student.statusBeforeDelete = student.status;
    student.status = "Deleted";
    student.updatedAt = new Date().toISOString();

    saveStudents();
    showMessage("Student moved to Recycle Bin.");
}

/* =====================================
   EVENT LISTENERS
===================================== */

$("addStudentBtn").addEventListener(
    "click",
    openAddStudentForm
);

$("studentSearch").addEventListener("input", renderStudents);
$("studentFilter").addEventListener("change", renderStudents);
$("feeType").addEventListener("change", updateFeeFields);
$("studentStatus").addEventListener("change", updateStatusFields);

$("studentList").addEventListener("click", function(event) {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const id = button.dataset.id;
    const action = button.dataset.action;

    if (action === "profile") viewStudentProfile(id);
    if (action === "edit") editStudent(id);
    if (action === "toggle") toggleStudentStatus(id);
    if (action === "archive") archiveStudent(id);
    if (action === "delete") deleteStudent(id);
    if (action === "restore") restoreStudent(id);
});

document.querySelectorAll("[data-close]").forEach(button => {
    button.addEventListener("click", () => {
        closeModal(button.dataset.close);
    });
});

document.querySelectorAll(".modal").forEach(modal => {
    modal.addEventListener("click", event => {
        if (event.target === modal) {
            closeModal(modal.id);
        }
    });
});

/* =====================================
   INITIALIZE
===================================== */

updateFeeFields();
updateStatusFields();
loadStudents();

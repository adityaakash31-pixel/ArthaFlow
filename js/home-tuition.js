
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
    renderFeeManagement();
    renderStudentHistory();
    renderMainDashboard();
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
   STEP 2 - FEE MANAGEMENT
===================================== */

function money(amount) {
    return "₹" + Number(amount || 0).toLocaleString("en-IN", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
    });
}

function ensureFeeData(student) {
    if (!Array.isArray(student.feeDues)) {
        student.feeDues = [];
    }

    if (!Array.isArray(student.payments)) {
        student.payments = [];
    }
}

function getDuePaid(student, dueId) {
    ensureFeeData(student);

    return student.payments.reduce((total, payment) => {
        const allocated = Array.isArray(payment.allocations)
            ? payment.allocations : [];

        return total + allocated.reduce((sum, item) => {
            return String(item.dueId) === String(dueId)
                ? sum + Number(item.amount || 0)
                : sum;
        }, 0);
    }, 0);
}

function getDueRemaining(student, due) {
    return Math.max(
        0,
        Number(due.amount || 0) - getDuePaid(student, due.id)
    );
}

function getStudentAdvance(student) {
    ensureFeeData(student);

    return student.payments.reduce((total, payment) => {
        return total + Number(payment.advanceAmount || 0);
    }, 0);
}

function getStudentFeeTotals(student) {
    ensureFeeData(student);

    const total = student.feeDues.reduce(
        (sum, due) => sum + Number(due.amount || 0), 0
    );

    const received = student.payments.reduce(
        (sum, payment) => sum + Number(payment.amount || 0), 0
    );

    const remaining = student.feeDues.reduce(
        (sum, due) => sum + getDueRemaining(student, due), 0
    );

    return {
        total,
        received,
        remaining,
        advance: getStudentAdvance(student)
    };
}

function updateFeeStudentOptions() {
    const activeStudents = homeTuitionStudents.filter(
        student => student.status === "Active"
    );

    ["feeStudent", "paymentStudent"].forEach(id => {
        const select = $(id);
        const previous = select.value;

        select.innerHTML = '<option value="">Select Student</option>';

        activeStudents.forEach(student => {
            const option = document.createElement("option");
            option.value = student.id;
            option.textContent =
                student.name + " - " + student.className;
            select.appendChild(option);
        });

        if (activeStudents.some(
            student => String(student.id) === previous
        )) {
            select.value = previous;
        }
    });
}

function openCreateFeeForm() {
    updateFeeStudentOptions();

    $("feeDueForm").reset();
    $("feeTypeDisplay").value = "";
    $("feeDueDate").value = new Date().toISOString().slice(0, 10);
    $("classFeeSubject").value = "";

    updateFeeDueFields();
    openModal("feeDueModal");
}

function updateFeeDueFields() {
    const student = getStudent($("feeStudent").value);

    if (!student) {
        $("feeTypeDisplay").value = "";
        $("classFeeFields").classList.add("hidden");
        return;
    }

    const type = student.feeType || "Monthly";

    $("feeTypeDisplay").value = type;
    $("dueAmount").value = student.feeAmount || "";

    if (type === "Monthly") {
        $("feePeriodLabel").textContent = "Month and Year *";
        $("feePeriod").placeholder = "e.g. January 2027";
        $("classFeeFields").classList.add("hidden");
    } else if (type === "Yearly") {
        $("feePeriodLabel").textContent = "Year *";
        $("feePeriod").placeholder = "e.g. 2027";
        $("classFeeFields").classList.add("hidden");
    } else {
        $("feePeriodLabel").textContent = "Class Record / Description *";
        $("feePeriod").placeholder = "e.g. Mathematics Class";
        $("classFeeFields").classList.remove("hidden");
    }
}

$("feeStudent").addEventListener("change", updateFeeDueFields);

$("feeDueForm").addEventListener("submit", function(event) {
    event.preventDefault();

    const student = getStudent($("feeStudent").value);

    if (!student || student.status !== "Active") {
        showMessage("Please select an active student.");
        return;
    }

    ensureFeeData(student);

    const type = student.feeType || "Monthly";
    const period = $("feePeriod").value.trim();
    const amount = Number($("dueAmount").value);
    const dueDate = $("feeDueDate").value;
    const subject = $("classFeeSubject").value.trim();

    if (!period || !Number.isFinite(amount) || amount <= 0 ||
        !isValidDate(dueDate)) {
        showMessage("Please enter valid fee details.");
        return;
    }

    if (type === "Yearly" && !/^\d{4}$/.test(period)) {
        showMessage("Enter the year in YYYY format.");
        return;
    }

    if (type === "Monthly" &&
        !/^[A-Za-z]+\s+\d{4}$/.test(period)) {
        showMessage("Enter the month and year, e.g. January 2027.");
        return;
    }

    const duplicate = student.feeDues.some(due =>
        due.feeType === type &&
        due.period.toLowerCase() === period.toLowerCase()
    );

    if (duplicate && type !== "Per Class") {
        showMessage("Fee for this period already exists.");
        return;
    }

    student.feeDues.push({
        id: "due_" + Date.now() + "_" +
            Math.random().toString(36).slice(2, 7),
        feeType: type,
        period,
        amount,
        dueDate,
        subject: type === "Per Class" ? subject : "",
        createdAt: new Date().toISOString()
    });

    saveStudents();
    closeModal("feeDueModal");
    showMessage("Fee due created successfully.");
});

function openCollectFeeForm() {
    updateFeeStudentOptions();

    $("collectFeeForm").reset();
    $("paymentDate").value = new Date().toISOString().slice(0, 10);
    $("paymentBalanceInfo").textContent =
        "Select a student to view fee balance.";

    openModal("collectFeeModal");
}

function updatePaymentBalanceInfo() {
    const student = getStudent($("paymentStudent").value);

    if (!student) {
        $("paymentBalanceInfo").textContent =
            "Select a student to view fee balance.";
        return;
    }

    const totals = getStudentFeeTotals(student);

    $("paymentBalanceInfo").innerHTML = `
        Total Fees: <strong>${money(totals.total)}</strong><br>
        Received: <strong>${money(totals.received)}</strong><br>
        Remaining: <strong>${money(totals.remaining)}</strong><br>
        Advance: <strong>${money(totals.advance)}</strong>
    `;
}

$("paymentStudent").addEventListener(
    "change",
    updatePaymentBalanceInfo
);

$("collectFeeForm").addEventListener("submit", function(event) {
    event.preventDefault();

    const student = getStudent($("paymentStudent").value);

    if (!student || student.status !== "Active") {
        showMessage("Please select an active student.");
        return;
    }

    ensureFeeData(student);

    const amount = Number($("paymentAmount").value);
    const paymentDate = $("paymentDate").value;

    if (!Number.isFinite(amount) || amount <= 0 ||
        !isValidDate(paymentDate)) {
        showMessage("Please enter a valid payment amount and date.");
        return;
    }

    const dues = [...student.feeDues].sort((a, b) => {
        return String(a.dueDate).localeCompare(String(b.dueDate));
    });

    let amountLeft = amount;
    const allocations = [];

    dues.forEach(due => {
        if (amountLeft <= 0) return;

        const remaining = getDueRemaining(student, due);
        if (remaining <= 0) return;

        const allocated = Math.min(amountLeft, remaining);

        allocations.push({
            dueId: due.id,
            amount: allocated
        });

        amountLeft -= allocated;
    });

    student.payments.push({
        id: "pay_" + Date.now() + "_" +
            Math.random().toString(36).slice(2, 7),
        amount,
        paymentDate,
        paymentMode: $("paymentMode").value,
        remarks: $("paymentRemarks").value.trim(),
        allocations,
        advanceAmount: amountLeft,
        createdAt: new Date().toISOString()
    });

    saveStudents();
    closeModal("collectFeeModal");
    showMessage(
        amountLeft > 0
            ? "Payment saved. Extra amount added to advance."
            : "Payment saved successfully."
    );
});

function renderFeeManagement() {
    if (!$("feeRecordList")) return;

    updateFeeStudentOptions();

    let total = 0;
    let received = 0;
    let remaining = 0;
    let advance = 0;

    homeTuitionStudents.forEach(student => {
        if (student.status === "Deleted") return;

        const totals = getStudentFeeTotals(student);

        total += totals.total;
        received += totals.received;
        remaining += totals.remaining;
        advance += totals.advance;
    });

    $("feeTotal").textContent = money(total);
    $("feeReceived").textContent = money(received);
    $("feeRemaining").textContent = money(remaining);
    $("feeAdvance").textContent = money(advance);

    const query = $("feeSearch").value.trim().toLowerCase();
    const filter = $("feeStatusFilter").value;

    const list = $("feeRecordList");
    list.innerHTML = "";

    const records = [];

    homeTuitionStudents.forEach(student => {
        if (student.status === "Deleted") return;

        ensureFeeData(student);

        student.feeDues.forEach(due => {
            const paid = getDuePaid(student, due.id);
            const pending = getDueRemaining(student, due);

            let status = "Pending";
            if (pending === 0) status = "Paid";
            else if (paid > 0) status = "Partial";

            const searchable = [
                student.name,
                student.className,
                due.period,
                due.feeType,
                due.subject
            ].join(" ").toLowerCase();

            if (query && !searchable.includes(query)) return;
            if (filter !== "All" && filter !== status) return;

            records.push({
                student,
                due,
                paid,
                pending,
                status
            });
        });
    });

    $("feeEmptyMessage").style.display =
        records.length ? "none" : "block";

    if (!records.length) {
        $("feeEmptyMessage").textContent =
            "No matching fee records found.";
        return;
    }

    records.sort((a, b) =>
        String(b.due.dueDate).localeCompare(String(a.due.dueDate))
    );

    records.forEach(record => {
        const { student, due, paid, pending, status } = record;

        const card = document.createElement("div");
        card.className = "fee-record";

        card.innerHTML = `
            <h4>${escapeHTML(student.name)}
                <span class="status ${status === "Paid" ? "" : "Inactive"}">
                    ${status}
                </span>
            </h4>
            <p>Class: ${escapeHTML(student.className)}</p>
            <p>Fee Type: ${escapeHTML(due.feeType)}</p>
            <p>Period: ${escapeHTML(due.period)}</p>
            ${due.subject
                ? `<p>Subject: ${escapeHTML(due.subject)}</p>`
                : ""}
            <p>Due Date: ${escapeHTML(due.dueDate)}</p>
            <p>Total Fee: ${money(due.amount)}</p>
            <p>Received: ${money(paid)}</p>
            <p class="fee-balance">Remaining: ${money(pending)}</p>
        `;

        list.appendChild(card);
    });
}

function showPaymentHistory() {
    const content = $("paymentHistoryContent");
    content.innerHTML = "";

    const payments = [];

    homeTuitionStudents.forEach(student => {
        if (student.status === "Deleted") return;

        ensureFeeData(student);

        student.payments.forEach(payment => {
            payments.push({ student, payment });
        });
    });

    payments.sort((a, b) =>
        String(b.payment.paymentDate).localeCompare(
            String(a.payment.paymentDate)
        )
    );

    if (!payments.length) {
        content.innerHTML =
            '<p class="empty-message">No payments recorded yet.</p>';
    } else {
        payments.forEach(({ student, payment }) => {
            const item = document.createElement("div");
            item.className = "history-item";

            item.innerHTML = `
                <strong>${escapeHTML(student.name)}</strong><br>
                Amount: ${money(payment.amount)}<br>
                Date: ${escapeHTML(payment.paymentDate)}<br>
                Mode: ${escapeHTML(payment.paymentMode || "-")}<br>
                Advance: ${money(payment.advanceAmount || 0)}<br>
                Remarks: ${escapeHTML(payment.remarks || "-")}
            `;

            content.appendChild(item);
        });
    }

    openModal("paymentHistoryModal");
}

/* Fee Management events */

$("createFeeBtn").addEventListener("click", openCreateFeeForm);
$("collectFeeBtn").addEventListener("click", openCollectFeeForm);
$("paymentHistoryBtn").addEventListener("click", showPaymentHistory);

$("feeSearch").addEventListener("input", renderFeeManagement);
$("feeStatusFilter").addEventListener("change", renderFeeManagement);


/* =====================================
   STEP 3 - STUDENT HISTORY
===================================== */

function formatHistoryDate(value) {
    if (!value) return "-";

    const date = new Date(value + "T00:00:00");

    if (Number.isNaN(date.getTime())) {
        return escapeHTML(value);
    }

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}

function renderStudentHistory() {
    const select = $("historyStudent");
    if (!select) return;

    const previous = select.value;

    select.innerHTML = '<option value="">Select Student</option>';

    homeTuitionStudents
        .filter(student => student.status !== "Deleted")
        .forEach(student => {
            const option = document.createElement("option");
            option.value = student.id;
            option.textContent =
                student.name + " - " + student.className +
                " (" + student.status + ")";
            select.appendChild(option);
        });

    if (homeTuitionStudents.some(
        student => String(student.id) === previous &&
        student.status !== "Deleted"
    )) {
        select.value = previous;
    }

    if (select.value) {
        showStudentHistory();
    } else {
        $("studentHistorySummary").classList.add("hidden");
        $("historyStudentProfile").innerHTML = "";
        $("studentHistoryList").innerHTML = "";
        $("historyEmptyMessage").style.display = "block";
        $("historyEmptyMessage").textContent =
            "Select a student to view their history.";
    }
}

function showStudentHistory() {
    const student = getStudent($("historyStudent").value);

    const list = $("studentHistoryList");
    const empty = $("historyEmptyMessage");

    list.innerHTML = "";
    $("historyStudentProfile").innerHTML = "";

    if (!student) {
        $("studentHistorySummary").classList.add("hidden");
        empty.style.display = "block";
        empty.textContent = "Select a student to view their history.";
        return;
    }

    ensureFeeData(student);

    const totals = getStudentFeeTotals(student);

    $("studentHistorySummary").classList.remove("hidden");

    $("historyTotalFee").textContent = money(totals.total);
    $("historyReceived").textContent = money(totals.received);
    $("historyRemaining").textContent = money(totals.remaining);
    $("historyAdvance").textContent = money(totals.advance);

    /* Complete Student Profile */

    $("historyStudentProfile").innerHTML = `
        <h4>Complete Student Profile</h4>

        <div class="history-profile-row">
            <strong>Name:</strong> ${escapeHTML(student.name)}
        </div>

        <div class="history-profile-row">
            <strong>Class:</strong> ${escapeHTML(student.className)}
        </div>

        <div class="history-profile-row">
            <strong>Mobile:</strong> ${escapeHTML(student.mobile || "-")}
        </div>

        <div class="history-profile-row">
            <strong>Subject:</strong> ${escapeHTML(student.subject || "-")}
        </div>

        <div class="history-profile-row">
            <strong>Joining Date:</strong>
            ${formatHistoryDate(student.joiningDate)}
        </div>

        <div class="history-profile-row">
            <strong>Leave Date:</strong>
            ${formatHistoryDate(student.leaveDate)}
        </div>

        <div class="history-profile-row">
            <strong>Current Status:</strong>
            ${escapeHTML(student.status)}
        </div>

        <div class="history-profile-row">
            <strong>Fee Type:</strong>
            ${escapeHTML(student.feeType || "-")}
        </div>

        <div class="history-profile-row">
            <strong>Agreed Fee:</strong>
            ${money(student.feeAmount)}
        </div>
    `;

    const filter = $("historyFilter").value;
    const entries = [];

    /* Joining History */

    entries.push({
        type: "Profile",
        date: student.joiningDate,
        title: "Student Joined",
        details: [
            "Student: " + student.name,
            "Class: " + student.className,
            "Joining Date: " + student.joiningDate
        ]
    });

    /* Leaving History */

    if (student.leaveDate) {
        entries.push({
            type: "Profile",
            date: student.leaveDate,
            title: "Student Leave Date",
            details: [
                "Student: " + student.name,
                "Leave Date: " + student.leaveDate
            ]
        });
    }

    /* Current Status */

    entries.push({
        type: "Profile",
        date: student.updatedAt
            ? student.updatedAt.slice(0, 10)
            : student.joiningDate,
        title: "Current Student Status",
        details: [
            "Status: " + student.status
        ]
    });

    /* Fee History */

    student.feeDues.forEach(due => {
        const paid = getDuePaid(student, due.id);
        const pending = getDueRemaining(student, due);

        let category = "Fee";

        if (due.feeType === "Monthly") category = "Monthly";
        if (due.feeType === "Yearly") category = "Yearly";
        if (due.feeType === "Per Class") category = "Class";

        entries.push({
            type: category,
            date: due.createdAt
                ? due.createdAt.slice(0, 10)
                : due.dueDate,
            title: category === "Class"
                ? "Class Fee Record"
                : "Fee Due Created",
            details: [
                "Fee Type: " + due.feeType,
                "Period: " + due.period,
                "Fee Amount: " + money(due.amount),
                "Received: " + money(paid),
                "Remaining: " + money(pending),
                "Due Date: " + due.dueDate,
                ...(due.subject ? ["Subject: " + due.subject] : [])
            ]
        });
    });

    /* Payment History */

    student.payments.forEach(payment => {
        const allocationDetails = [];

        (payment.allocations || []).forEach(allocation => {
            const due = student.feeDues.find(
                item => String(item.id) === String(allocation.dueId)
            );

            if (due) {
                allocationDetails.push(
                    due.period + ": " + money(allocation.amount)
                );
            }
        });

        entries.push({
            type: "Payment",
            date: payment.paymentDate,
            title: "Fee Payment Received",
            details: [
                "Amount: " + money(payment.amount),
                "Payment Mode: " + (payment.paymentMode || "-"),
                "Allocated To: " +
                    (allocationDetails.length
                        ? allocationDetails.join(", ")
                        : "Advance"),
                "Advance: " + money(payment.advanceAmount || 0),
                "Remarks: " + (payment.remarks || "-")
            ]
        });
    });

    /* Filter History */

    const filteredEntries = entries.filter(entry => {
        return filter === "All" || entry.type === filter;
    });

    filteredEntries.sort((a, b) =>
        String(b.date || "").localeCompare(String(a.date || ""))
    );

    $("historyHeading").textContent =
        filter === "All"
            ? "Complete Student Timeline"
            : filter + " History";

    empty.style.display =
        filteredEntries.length ? "none" : "block";

    if (!filteredEntries.length) {
        empty.textContent = "No records available in this category.";
        return;
    }

    filteredEntries.forEach(entry => {
        const card = document.createElement("div");

        card.className = "history-entry " +
            (entry.type === "Payment" ? "payment" :
             entry.type === "Fee" ||
             entry.type === "Monthly" ||
             entry.type === "Yearly" ||
             entry.type === "Class" ? "fee" : "profile");

        card.innerHTML = `
            <h4>${escapeHTML(entry.title)}</h4>

            <p class="history-date">
                Date: ${formatHistoryDate(entry.date)}
            </p>

            ${entry.details.map(detail =>
                `<p>${escapeHTML(detail)}</p>`
            ).join("")}
        `;

        list.appendChild(card);
    });
}

/* Student History Events */

$("historyStudent").addEventListener(
    "change",
    showStudentHistory
);

$("historyFilter").addEventListener(
    "change",
    showStudentHistory
);


/* =====================================
   STEP 4 - MAIN DASHBOARD
===================================== */

function renderMainDashboard() {

    if (!$("dashTotalFees")) return;

    const students = homeTuitionStudents.filter(
        student => student.status !== "Deleted"
    );

    const now = new Date();

    const currentMonth =
        now.getFullYear() + "-" +
        String(now.getMonth() + 1).padStart(2, "0");

    const currentYear = String(now.getFullYear());

    $("dashboardDate").textContent =
        now.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "long",
            year: "numeric"
        });

    let totalFees = 0;
    let totalReceived = 0;
    let totalRemaining = 0;
    let totalAdvance = 0;

    let monthCollection = 0;
    let yearCollection = 0;

    let pendingRecords = 0;
    const pendingStudents = new Set();

    const typeTotals = {
        Monthly: { total: 0, received: 0, remaining: 0 },
        Yearly: { total: 0, received: 0, remaining: 0 },
        "Per Class": { total: 0, received: 0, remaining: 0 }
    };

    const recentPayments = [];
    const pendingList = [];

    students.forEach(student => {

        ensureFeeData(student);

        const totals = getStudentFeeTotals(student);

        totalFees += totals.total;
        totalReceived += totals.received;
        totalRemaining += totals.remaining;
        totalAdvance += totals.advance;

        /* Fee Type Calculation */

        student.feeDues.forEach(due => {

            const type = typeTotals[due.feeType];

            if (!type) return;

            const paid = getDuePaid(student, due.id);
            const remaining = getDueRemaining(student, due);

            type.total += Number(due.amount || 0);
            type.received += paid;
            type.remaining += remaining;

            if (remaining > 0) {
                pendingRecords++;

                pendingStudents.add(String(student.id));

                pendingList.push({
                    studentName: student.name,
                    className: student.className,
                    period: due.period,
                    dueDate: due.dueDate,
                    remaining,
                    feeType: due.feeType
                });
            }
        });

        /* Payment Collection */

        student.payments.forEach(payment => {

            const paymentDate = String(
                payment.paymentDate || ""
            );

            if (paymentDate.slice(0, 7) === currentMonth) {
                monthCollection += Number(payment.amount || 0);
            }

            if (paymentDate.slice(0, 4) === currentYear) {
                yearCollection += Number(payment.amount || 0);
            }

            recentPayments.push({
                studentName: student.name,
                className: student.className,
                amount: Number(payment.amount || 0),
                date: payment.paymentDate,
                mode: payment.paymentMode || "Other"
            });
        });
    });

    /* Main Summary */

    $("dashTotalFees").textContent = money(totalFees);
    $("dashReceived").textContent = money(totalReceived);
    $("dashRemaining").textContent = money(totalRemaining);
    $("dashAdvance").textContent = money(totalAdvance);

    $("dashMonthCollection").textContent =
        money(monthCollection);

    $("dashYearCollection").textContent =
        money(yearCollection);

    $("dashPendingRecords").textContent =
        pendingRecords;

    $("dashPendingStudents").textContent =
        pendingStudents.size;

    /* Fee Type Summary */

    $("dashMonthlyTotal").textContent =
        money(typeTotals.Monthly.total);

    $("dashMonthlyReceived").textContent =
        money(typeTotals.Monthly.received);

    $("dashMonthlyRemaining").textContent =
        money(typeTotals.Monthly.remaining);

    $("dashYearlyTotal").textContent =
        money(typeTotals.Yearly.total);

    $("dashYearlyReceived").textContent =
        money(typeTotals.Yearly.received);

    $("dashYearlyRemaining").textContent =
        money(typeTotals.Yearly.remaining);

    $("dashClassTotal").textContent =
        money(typeTotals["Per Class"].total);

    $("dashClassReceived").textContent =
        money(typeTotals["Per Class"].received);

    $("dashClassRemaining").textContent =
        money(typeTotals["Per Class"].remaining);

    /* Recent Payments */

    recentPayments.sort((a, b) =>
        String(b.date || "").localeCompare(String(a.date || ""))
    );

    const recentBox = $("dashboardRecentPayments");

    recentBox.innerHTML = "";

    if (!recentPayments.length) {
        recentBox.innerHTML =
            '<p class="dashboard-empty">No payments received yet.</p>';
    } else {
        recentPayments.slice(0, 8).forEach(payment => {

            const item = document.createElement("div");

            item.className = "dashboard-list-item";

            item.innerHTML = `
                <strong>${escapeHTML(payment.studentName)}</strong><br>
                ${money(payment.amount)} ·
                ${escapeHTML(payment.mode)}<br>
                <span>${formatHistoryDate(payment.date)}</span>
            `;

            recentBox.appendChild(item);
        });
    }

    /* Pending Fee Records */

    pendingList.sort((a, b) =>
        String(a.dueDate || "").localeCompare(
            String(b.dueDate || "")
        )
    );

    const pendingBox = $("dashboardPendingList");

    pendingBox.innerHTML = "";

    if (!pendingList.length) {
        pendingBox.innerHTML =
            '<p class="dashboard-empty">No pending fee records.</p>';
    } else {
        pendingList.slice(0, 8).forEach(record => {

            const item = document.createElement("div");

            item.className = "dashboard-list-item";

            item.innerHTML = `
                <strong>${escapeHTML(record.studentName)}</strong><br>
                ${escapeHTML(record.className)} ·
                ${escapeHTML(record.period)}<br>
                Remaining: <strong>${money(record.remaining)}</strong><br>
                Due Date: ${formatHistoryDate(record.dueDate)}
            `;

            pendingBox.appendChild(item);
        });
    }
}


/* =====================================
   STEP 5 - REPORTS
===================================== */

function updateReportFilters() {
    const type = $("reportType").value;

    $("reportStudentGroup").classList.toggle(
        "hidden",
        type !== "Student"
    );

    $("reportMonthGroup").classList.toggle(
        "hidden",
        type !== "Monthly"
    );

    $("reportYearGroup").classList.toggle(
        "hidden",
        type !== "Yearly"
    );

    $("reportFeeTypeGroup").classList.toggle(
        "hidden",
        type !== "FeeType"
    );
}

function updateReportStudentOptions() {
    const select = $("reportStudent");
    const previous = select.value;

    select.innerHTML = '<option value="">All Students</option>';

    homeTuitionStudents
        .filter(student => student.status !== "Deleted")
        .forEach(student => {
            const option = document.createElement("option");
            option.value = student.id;
            option.textContent =
                student.name + " - " + student.className;
            select.appendChild(option);
        });

    if (homeTuitionStudents.some(
        student => String(student.id) === previous &&
        student.status !== "Deleted"
    )) {
        select.value = previous;
    }
}

function generateHomeTuitionReport() {

    const type = $("reportType").value;
    const selectedStudentId = $("reportStudent").value;
    const selectedMonth = $("reportMonth").value;
    const selectedYear = $("reportYear").value.trim();
    const selectedFeeType = $("reportFeeType").value;

    if (type === "Monthly" && !/^\d{4}-\d{2}$/.test(selectedMonth)) {
        showMessage("Please select a valid month.");
        return;
    }

    if (type === "Yearly" &&
        !/^\d{4}$/.test(selectedYear)) {
        showMessage("Please enter a valid year.");
        return;
    }

    const students = homeTuitionStudents.filter(
        student => student.status !== "Deleted"
    );

    const rows = [];

    let totalFees = 0;
    let totalReceived = 0;
    let totalRemaining = 0;
    let totalAdvance = 0;

    students.forEach(student => {

        ensureFeeData(student);

        if (type === "Student" && selectedStudentId &&
            String(student.id) !== selectedStudentId) {
            return;
        }

        /* Fee Due Reports */

        if (type !== "Payment") {

            student.feeDues.forEach(due => {

                const paid = getDuePaid(student, due.id);
                const remaining = getDueRemaining(student, due);

                if (type === "Monthly" &&
                    due.dueDate.slice(0, 7) !== selectedMonth) {
                    return;
                }

                if (type === "Yearly" &&
                    due.dueDate.slice(0, 4) !== selectedYear) {
                    return;
                }

                if (type === "FeeType" &&
                    selectedFeeType !== "All" &&
                    due.feeType !== selectedFeeType) {
                    return;
                }

                if (type === "Pending" && remaining <= 0) {
                    return;
                }

                rows.push({
                    kind: "Fee",
                    student: student.name,
                    className: student.className,
                    feeType: due.feeType,
                    period: due.period,
                    date: due.dueDate,
                    amount: Number(due.amount || 0),
                    received: paid,
                    remaining
                });

                totalFees += Number(due.amount || 0);
                totalReceived += paid;
                totalRemaining += remaining;
            });

            if (type === "Student") {
                totalAdvance += getStudentAdvance(student);
            }
        }

        /* Payment Report */

        if (type === "Payment") {

            student.payments.forEach(payment => {

                rows.push({
                    kind: "Payment",
                    student: student.name,
                    className: student.className,
                    feeType: "-",
                    period: payment.remarks || "-",
                    date: payment.paymentDate,
                    amount: Number(payment.amount || 0),
                    received: Number(payment.amount || 0),
                    remaining: Number(payment.advanceAmount || 0),
                    mode: payment.paymentMode || "-"
                });

                totalReceived += Number(payment.amount || 0);
                totalAdvance += Number(payment.advanceAmount || 0);
            });
        }
    });

    rows.sort((a, b) =>
        String(b.date || "").localeCompare(String(a.date || ""))
    );

    if (type === "Payment") {
        totalFees = 0;
        totalRemaining = 0;
    }

    if (type === "Pending") {
        totalReceived = rows.reduce(
            (sum, row) => sum + row.received, 0
        );
    }

    const reportNames = {
        Student: "Student-wise Report",
        Monthly: "Monthly Report",
        Yearly: "Yearly Report",
        Pending: "Pending Fee Report",
        Payment: "Payment Report",
        FeeType: "Fee Type Report"
    };

    const title = reportNames[type];

    const output = $("reportOutput");

    const summary = `
        <div class="report-summary">
            <div class="report-summary-card">
                <span>Total Fees</span>
                <strong>${money(totalFees)}</strong>
            </div>
            <div class="report-summary-card">
                <span>Received</span>
                <strong>${money(totalReceived)}</strong>
            </div>
            <div class="report-summary-card">
                <span>Remaining</span>
                <strong>${money(totalRemaining)}</strong>
            </div>
            <div class="report-summary-card">
                <span>Advance</span>
                <strong>${money(totalAdvance)}</strong>
            </div>
        </div>
    `;

    let tableRows = "";

    rows.forEach(row => {

        tableRows += `
            <tr>
                <td>${escapeHTML(row.student)}</td>
                <td>${escapeHTML(row.className)}</td>
                <td>${escapeHTML(row.feeType)}</td>
                <td>${escapeHTML(row.period)}</td>
                <td>${escapeHTML(row.date || "-")}</td>
                <td>${money(row.amount)}</td>
                <td>${money(row.received)}</td>
                <td>${money(row.remaining)}</td>
                ${type === "Payment"
                    ? `<td>${escapeHTML(row.mode)}</td>`
                    : ""}
            </tr>
        `;
    });

    const headers = type === "Payment"
        ? `<th>Student</th><th>Class</th><th>Type</th>
           <th>Remarks</th><th>Payment Date</th><th>Amount</th>
           <th>Received</th><th>Advance</th><th>Mode</th>`
        : `<th>Student</th><th>Class</th><th>Fee Type</th>
           <th>Period</th><th>Due Date</th><th>Total Fee</th>
           <th>Received</th><th>Remaining</th>`;

    output.innerHTML = `
        <h3 class="report-heading">${title}</h3>
        <p class="report-note">
            Generated on ${formatHistoryDate(
                new Date().toISOString().slice(0, 10)
            )}
            · Total Records: ${rows.length}
        </p>

        ${summary}

        ${rows.length ? `
            <table class="report-table">
                <thead><tr>${headers}</tr></thead>
                <tbody>${tableRows}</tbody>
            </table>
        ` : `
            <p class="empty-message">
                No records found for this report.
            </p>
        `}

        <p class="report-note">
            This report includes saved fee due and payment records only.
        </p>
    `;

    output.dataset.reportTitle = title;
}

/* Print / Save PDF */

function printHomeTuitionReport() {

    const output = $("reportOutput");

    if (!output.dataset.reportTitle) {
        showMessage("Please generate a report first.");
        return;
    }

    const printWindow = window.open("", "_blank");

    if (!printWindow) {
        showMessage("Allow pop-ups to print the report.");
        return;
    }

    const reportHTML = output.innerHTML;

    printWindow.document.open();

    printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>${escapeHTML(output.dataset.reportTitle)}</title>
            <meta name="viewport" content="width=device-width, initial-scale=1">

            <style>
                body {
                    font-family: Arial, sans-serif;
                    padding: 25px;
                    color: #172033;
                }

                h2, h3 {
                    color: #1e3a8a;
                }

                .report-summary {
                    display: grid;
                    grid-template-columns: repeat(4, 1fr);
                    gap: 10px;
                    margin: 20px 0;
                }

                .report-summary-card {
                    border: 1px solid #ddd;
                    padding: 12px;
                }

                .report-summary-card span,
                .report-note {
                    font-size: 12px;
                    color: #667085;
                }

                .report-summary-card strong {
                    display: block;
                    margin-top: 8px;
                }

                .report-table {
                    width: 100%;
                    border-collapse: collapse;
                    margin-top: 15px;
                    font-size: 11px;
                }

                .report-table th,
                .report-table td {
                    border: 1px solid #ccc;
                    padding: 7px;
                    text-align: left;
                }

                .report-table th {
                    background: #edf1f8;
                }

                @media print {
                    body {
                        padding: 0;
                    }

                    .report-table tr {
                        page-break-inside: avoid;
                    }
                }
            </style>
        </head>

        <body>
            <h2>ArthaFlow - Home Tuition Manager</h2>
            ${reportHTML}
            <script>
                window.onload = function() {
                    window.print();
                };
            <\/script>
        </body>
        </html>
    `);

    printWindow.document.close();
}

/* Report Events */

$("reportType").addEventListener(
    "change",
    updateReportFilters
);

$("generateReportBtn").addEventListener(
    "click",
    generateHomeTuitionReport
);

$("printReportBtn").addEventListener(
    "click",
    printHomeTuitionReport
);

/* =====================================
   STEP 6 - ADDITIONAL FEATURES
===================================== */


/* ---------- DATA BACKUP ---------- */

function downloadHomeTuitionBackup() {

  const backupData = {
    app: "ArthaFlow Home Tuition Manager",
    version: 1,
    exportedAt: new Date().toISOString(),
    students: homeTuitionStudents
  };

  const blob = new Blob(
    [JSON.stringify(backupData, null, 2)],
    { type: "application/json" }
  );

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download =
    "ArthaFlow-Home-Tuition-Backup-" +
    new Date().toISOString().slice(0, 10) +
    ".json";

  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);

  showMessage("Backup downloaded successfully.");
}


/* ---------- RESTORE BACKUP ---------- */

function restoreHomeTuitionBackup() {

  const fileInput = $("restoreBackupFile");
  const file = fileInput.files[0];

  if (!file) {
    showMessage("Please select a backup file first.");
    return;
  }

  if (!confirm(
    "Restore records from this backup? Existing records with matching IDs may be updated. Other records will be kept."
  )) {
    return;
  }

  const reader = new FileReader();

  reader.onload = function(event) {

    try {

      const backup = JSON.parse(event.target.result);

      if (
        !backup ||
        !Array.isArray(backup.students) ||
        backup.app !== "ArthaFlow Home Tuition Manager"
      ) {
        showMessage("Invalid Home Tuition backup file.");
        return;
      }

      const validStudents = backup.students.filter(student =>
        student &&
        student.id !== undefined &&
        student.id !== null &&
        String(student.id).trim() !== ""
      );

      if (validStudents.length !== backup.students.length) {
        showMessage("Backup contains invalid student records. Restore cancelled.");
        return;
      }

      const mergedStudents = new Map();

      homeTuitionStudents.forEach(student => {
        mergedStudents.set(String(student.id), student);
      });

      validStudents.forEach(student => {
        mergedStudents.set(String(student.id), student);
      });

      homeTuitionStudents = Array.from(mergedStudents.values());

      saveStudents();

      fileInput.value = "";

      showMessage(
        validStudents.length + " backup records restored successfully."
      );

    } catch (error) {

      showMessage("Could not read this backup file.");

    }
  };

  reader.onerror = function() {
    showMessage("Error reading backup file.");
  };

  reader.readAsText(file);
}


/* ---------- CSV EXPORT ---------- */

function homeTuitionCSVValue(value) {

  if (value === undefined || value === null) {
    value = "";
  }

  if (typeof value === "object") {
    value = JSON.stringify(value);
  }

  return '"' + String(value).replace(/"/g, '""') + '"';
}


function exportHomeTuitionCSV() {

  const rows = [];

  rows.push([
    "Record Type",
    "Student ID",
    "Student Name",
    "Mobile",
    "Class",
    "Subject",
    "Student Status",
    "Fee Type",
    "Period",
    "Due Date",
    "Fee Amount",
    "Payment Date",
    "Payment Amount",
    "Payment Mode",
    "Remarks",
    "Advance Amount",
    "Payment Allocations"
  ]);

  homeTuitionStudents.forEach(student => {

    const base = [
      student.id,
      student.name || "",
      student.mobile || "",
      student.className || "",
      student.subject || "",
      student.status || ""
    ];

    const dues = Array.isArray(student.feeDues)
      ? student.feeDues
      : [];

    const payments = Array.isArray(student.payments)
      ? student.payments
      : [];

    if (dues.length === 0 && payments.length === 0) {
  rows.push([
    "Student",
    ...base,
    "", "", "", "", "", "", "", "", "", ""
  ]);
}

dues.forEach(due => {
  rows.push([
    "Fee Due",
    ...base,
    due.feeType || "",
    due.period || "",
    due.dueDate || "",
    Number(due.amount || 0),
    "", "", "", "", "", ""
  ]);
});

    payments.forEach(payment => {

      rows.push([
        "Payment",
        ...base,
        "", "",
        "",
        "",
        payment.paymentDate || "",
        Number(payment.amount || 0),
        payment.paymentMode || "",
        payment.remarks || "",
        Number(payment.advanceAmount || 0),
        payment.allocations || []
      ]);

    });

  });

  const csv = "\uFEFF" + rows.map(row =>
    row.map(homeTuitionCSVValue).join(",")
  ).join("\n");

  const blob = new Blob(
    [csv],
    { type: "text/csv;charset=utf-8;" }
  );

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download =
    "ArthaFlow-Home-Tuition-Data-" +
    new Date().toISOString().slice(0, 10) +
    ".csv";

  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);

  showMessage("CSV data exported successfully.");
}


/* ---------- DUPLICATE STUDENT CHECK ---------- */

function checkDuplicateHomeTuitionStudent() {

  const nameInput = $("studentName");
  const classInput = $("className");
  const mobileInput = $("mobile");
  const idInput = $("studentId");

  if (!nameInput || !classInput) {
    return false;
  }

  const name = nameInput.value.trim().toLowerCase();
  const className = classInput.value.trim().toLowerCase();

  const mobile = mobileInput
    ? mobileInput.value.trim().replace(/\s+/g, "")
    : "";

  const currentId = idInput ? String(idInput.value) : "";

  if (!name || !className) {
    return false;
  }

  return homeTuitionStudents.some(student => {

    if (String(student.id) === currentId && currentId !== "") {
      return false;
    }

    const existingName =
      String(student.name || "").trim().toLowerCase();

    const existingClass =
      String(student.className || "").trim().toLowerCase();

    const existingMobile =
      String(student.mobile || "").trim().replace(/\s+/g, "");

    if (
      existingName === name &&
      existingClass === className
    ) {
      if (!mobile || !existingMobile) {
        return true;
      }

      return mobile === existingMobile;
    }

    return false;

  });
}


/* ---------- STUDENT FORM VALIDATION ---------- */

function validateHomeTuitionStudentForm(event) {

  const nameInput = $("studentName");
  const classInput = $("className");
  const feeInput = $("feeAmount");
  const mobileInput = $("mobile");

  if (!nameInput || !classInput) {
    return;
  }

  const name = nameInput.value.trim();
  const className = classInput.value.trim();

  if (!name) {
    event.preventDefault();
    event.stopImmediatePropagation();
    showMessage("Please enter student name.");
    nameInput.focus();
    return;
  }

  if (!className) {
    event.preventDefault();
    event.stopImmediatePropagation();
    showMessage("Please enter student class.");
    classInput.focus();
    return;
  }

  if (mobileInput && mobileInput.value.trim()) {

    const mobile = mobileInput.value.trim().replace(/\s+/g, "");

    if (!/^[0-9]{10}$/.test(mobile)) {
      event.preventDefault();
      event.stopImmediatePropagation();
      showMessage("Please enter a valid 10-digit mobile number.");
      mobileInput.focus();
      return;
    }
  }

  if (feeInput && feeInput.value.trim() !== "") {

    const amount = Number(feeInput.value);

    if (!Number.isFinite(amount) || amount < 0) {
      event.preventDefault();
      event.stopImmediatePropagation();
      showMessage("Please enter a valid fee amount.");
      feeInput.focus();
      return;
    }
  }

  if (checkDuplicateHomeTuitionStudent()) {

    event.preventDefault();
    event.stopImmediatePropagation();

    showMessage(
      "A student with the same name and class already exists."
    );

    nameInput.focus();
  }
}


/* ---------- ADDITIONAL FEATURES EVENTS ---------- */

$("backupDataBtn").addEventListener(
  "click",
  downloadHomeTuitionBackup
);

$("restoreBackupBtn").addEventListener(
  "click",
  restoreHomeTuitionBackup
);

$("exportDataBtn").addEventListener(
  "click",
  exportHomeTuitionCSV
);

if ($("studentForm")) {

  $("studentForm").addEventListener(
    "submit",
    validateHomeTuitionStudentForm,
    true
  );

}

/* =====================================
   INITIALIZE
===================================== */

updateFeeFields();
updateStatusFields();
loadStudents();
renderFeeManagement();
renderStudentHistory();
renderMainDashboard();
updateReportFilters();
updateReportStudentOptions();



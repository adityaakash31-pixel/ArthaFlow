
/* =====================================
   ArthaFlow - Home Tuition Manager
   Student Management
===================================== */

let homeTuitionStudents = [];

const studentList = document.getElementById("studentList");

const totalStudents = document.getElementById("totalStudents");
const activeStudents = document.getElementById("activeStudents");

const addStudentBtn = document.getElementById("addStudentBtn");
const archivedStudentsBtn = document.getElementById("archivedStudentsBtn");


/* LOAD STUDENTS */

function loadHomeTuitionStudents() {

    const savedData = localStorage.getItem(
        "arthaflow_home_tuition_students"
    );

    homeTuitionStudents = savedData
        ? JSON.parse(savedData)
        : [];

    renderStudents();
}


/* SAVE STUDENTS */

function saveHomeTuitionStudents() {

    localStorage.setItem(
        "arthaflow_home_tuition_students",
        JSON.stringify(homeTuitionStudents)
    );

    renderStudents();
}


/* DASHBOARD */

function updateStudentDashboard() {

    const active = homeTuitionStudents.filter(
        student => student.status === "Active"
    );

    totalStudents.textContent =
        homeTuitionStudents.length;

    activeStudents.textContent =
        active.length;
}



/* =====================================
   STUDENT PROFILE AND EDIT
===================================== */

function renderStudents(showArchived = false) {

    studentList.innerHTML = "";

    const filteredStudents = homeTuitionStudents.filter(
        student => showArchived
            ? student.status === "Archived"
            : student.status === "Active"
    );

    if (filteredStudents.length === 0) {

        studentList.innerHTML =
            "<p>No students found.</p>";

        updateStudentDashboard();
        return;
    }

    filteredStudents.forEach(student => {

        const card = document.createElement("div");

        card.className = "card";
        card.style.marginBottom = "12px";

        const name = document.createElement("h4");
        name.textContent = student.name;

        const details = document.createElement("p");
        details.textContent =
            "Class: " + student.className;

        const fee = document.createElement("p");
        fee.textContent =
            "Fee: ₹" + student.feeAmount +
            " (" + student.feeType + ")";

        const profileBtn = document.createElement("button");

        profileBtn.textContent = "View Profile";

        profileBtn.onclick = function () {

            viewStudentProfile(student.id);

        };

        card.appendChild(name);
        card.appendChild(details);
        card.appendChild(fee);
        card.appendChild(profileBtn);

        const editBtn = document.createElement("button");

        editBtn.textContent = "Edit Student";

        editBtn.onclick = function () {

            editStudent(student.id);

        };

        card.appendChild(editBtn);

        if (student.status === "Active") {

            const archiveBtn = document.createElement("button");

            archiveBtn.textContent = "Archive Student";

            archiveBtn.onclick = function () {

                if (confirm(
                    "Are you sure you want to archive this student?"
                )) {

                    student.status = "Archived";

                    saveHomeTuitionStudents();

                }

            };

            card.appendChild(archiveBtn);

        } else {

            const restoreBtn = document.createElement("button");

            restoreBtn.textContent = "Restore Student";

            restoreBtn.onclick = function () {

                student.status = "Active";

                saveHomeTuitionStudents();

            };

            card.appendChild(restoreBtn);

        }

        studentList.appendChild(card);

    });

    updateStudentDashboard();

}



/* =====================================
   COMPLETE STUDENT PROFILE
===================================== */

function viewStudentProfile(studentId) {

    const student = homeTuitionStudents.find(
        item => item.id === studentId
    );

    if (!student) return;

    alert(
        "STUDENT PROFILE\n\n" +

        "Name: " + student.name + "\n" +

        "Mobile: " + (student.mobile || "Not Added") + "\n" +

        "Class: " + student.className + "\n" +

        "Subject: " + (student.subject || "Not Added") + "\n" +

        "Joining Date: " + student.joiningDate + "\n" +

        "Fee Type: " + student.feeType + "\n" +

        "Fee Amount: ₹" + student.feeAmount + "\n" +

        "Monthly Due Date: " +
        (
            student.feeType === "Monthly"
                ? student.dueDate
                : "Not Applicable"
        ) + "\n" +

        "Status: " + student.status
    );

}


/* =====================================
   EDIT STUDENT DETAILS
===================================== */

function editStudent(studentId) {

    const student = homeTuitionStudents.find(
        item => item.id === studentId
    );

    if (!student) return;

    const newName = prompt(
        "Student Name:",
        student.name
    );

    if (newName === null || !newName.trim()) return;

    const newMobile = prompt(
        "Mobile Number:",
        student.mobile || ""
    );

    if (newMobile === null) return;

    const newClass = prompt(
        "Student Class:",
        student.className
    );

    if (newClass === null || !newClass.trim()) return;

    const newSubject = prompt(
        "Subject:",
        student.subject || ""
    );

    if (newSubject === null) return;

    const newJoiningDate = prompt(
        "Joining Date (YYYY-MM-DD):",
        student.joiningDate
    );

    if (newJoiningDate === null) return;

    if (
        !/^\d{4}-\d{2}-\d{2}$/.test(newJoiningDate) ||
        isNaN(new Date(newJoiningDate).getTime()) ||
        new Date(newJoiningDate).toISOString().slice(0, 10) !== newJoiningDate
    ) {
        alert("Please enter a valid Joining Date.");
        return;
    }

    const newFeeType = prompt(
        "Fee Type: Monthly or Per Class",
        student.feeType
    );

    if (newFeeType === null) return;

    const normalizedFeeType = newFeeType.trim().toLowerCase();

    if (
        normalizedFeeType !== "monthly" &&
        normalizedFeeType !== "per class"
    ) {
        alert("Please enter Monthly or Per Class.");
        return;
    }

    const newFee = prompt(
        "Agreed Fee Amount:",
        student.feeAmount
    );

    if (newFee === null) return;

    const feeAmount = Number(newFee);

    if (!Number.isFinite(feeAmount) || feeAmount <= 0) {
        alert("Please enter a valid fee amount.");
        return;
    }

    let dueDate = "";

    if (normalizedFeeType === "monthly") {

        const newDueDate = prompt(
            "Monthly Fee Due Date (1-31):",
            student.feeType === "Monthly"
                ? student.dueDate
                : "10"
        );

        if (
            newDueDate === null ||
            !/^\d{1,2}$/.test(newDueDate) ||
            Number(newDueDate) < 1 ||
            Number(newDueDate) > 31
        ) {
            alert("Please enter a valid due date (1-31).");
            return;
        }

        dueDate = Number(newDueDate);

    }

    student.name = newName.trim();
    student.mobile = newMobile.trim();
    student.className = newClass.trim();
    student.subject = newSubject.trim();
    student.joiningDate = newJoiningDate;
    student.feeType =
        normalizedFeeType === "monthly"
            ? "Monthly"
            : "Per Class";
    student.feeAmount = feeAmount;
    student.dueDate = dueDate;

    saveHomeTuitionStudents();

    alert("Student details updated successfully!");

}



/* =====================================
   ADD STUDENT - COMPLETE DETAILS
===================================== */

function addStudent() {

    const name = prompt("Enter Student Name:");

    if (!name || !name.trim()) return;

    const mobile = prompt("Enter Mobile Number:");

    if (mobile === null) return;

    const className = prompt("Enter Student Class:");

    if (!className || !className.trim()) return;

    const subject = prompt("Enter Subject:");

    if (subject === null) return;

    const joiningDate = prompt(
        "Enter Joining Date (YYYY-MM-DD):"
    );

    if (!joiningDate) return;

    if (
        !/^\d{4}-\d{2}-\d{2}$/.test(joiningDate) ||
        isNaN(new Date(joiningDate).getTime()) ||
        new Date(joiningDate).toISOString().slice(0, 10) !== joiningDate
    ) {
        alert("Please enter a valid Joining Date.");
        return;
    }

    const feeType = prompt(
        "Enter Fee Type: Monthly or Per Class"
    );

    if (!feeType) return;

    const normalizedFeeType =
        feeType.trim().toLowerCase();

    if (
        normalizedFeeType !== "monthly" &&
        normalizedFeeType !== "per class"
    ) {
        alert("Please enter Monthly or Per Class.");
        return;
    }

    const feeAmount = Number(
        prompt("Enter Agreed Fee Amount:")
    );

    if (
        !Number.isFinite(feeAmount) ||
        feeAmount <= 0
    ) {
        alert("Please enter a valid fee amount.");
        return;
    }

    let dueDate = "";

    if (normalizedFeeType === "monthly") {

        dueDate = prompt(
            "Enter Monthly Fee Due Date (1-31):"
        );

        if (
            dueDate === null ||
            !/^\d{1,2}$/.test(dueDate) ||
            Number(dueDate) < 1 ||
            Number(dueDate) > 31
        ) {
            alert("Please enter a valid due date (1-31).");
            return;
        }

        dueDate = Number(dueDate);

    }

    const student = {

        id: Date.now(),

        name: name.trim(),

        mobile: mobile.trim(),

        className: className.trim(),

        subject: subject.trim(),

        joiningDate: joiningDate,

        feeType:
            normalizedFeeType === "monthly"
                ? "Monthly"
                : "Per Class",

        feeAmount: feeAmount,

        dueDate: dueDate,

        status: "Active",

        createdAt: new Date().toISOString()

    };

    homeTuitionStudents.push(student);

    saveHomeTuitionStudents();

    alert("Student added successfully!");

}



/* ARCHIVED STUDENTS */

function showArchivedStudents() {

    renderStudents(true);

}


/* BUTTON EVENTS */

addStudentBtn.addEventListener(
    "click",
    addStudent
);

archivedStudentsBtn.addEventListener(
    "click",
    showArchivedStudents
);


/* INITIALIZE */

loadHomeTuitionStudents();


/* =====================================
   STEP 12 - PAYMENT COLLECTION
===================================== */

function collectStudentFee() {

    if (homeTuitionStudents.length === 0) {
        alert("Please add a student first.");
        return;
    }

    const activeStudents = homeTuitionStudents.filter(
        student => student.status === "Active"
    );

    if (activeStudents.length === 0) {
        alert("No active students found.");
        return;
    }

    const studentOptions = activeStudents.map(
        (student, index) =>
            (index + 1) + ". " +
            student.name + " - " +
            student.className
    ).join("\n");

    const choice = prompt(
        "SELECT STUDENT\n\n" + studentOptions +
        "\n\nEnter Student Number:"
    );

    if (choice === null) return;

    const index = Number(choice) - 1;

    if (
        !Number.isInteger(index) ||
        index < 0 ||
        index >= activeStudents.length
    ) {
        alert("Invalid student selection.");
        return;
    }

    const student = activeStudents[index];

    const amountInput = prompt(
        "Enter Received Amount (₹):"
    );

    if (amountInput === null) return;

    const amount = Number(amountInput);

    if (!Number.isFinite(amount) || amount <= 0) {
        alert("Please enter a valid amount.");
        return;
    }

    const today = new Date().toISOString().slice(0, 10);

    const paymentDate = prompt(
        "Payment Date (YYYY-MM-DD):",
        today
    );

    if (paymentDate === null) return;

    if (
        !/^\d{4}-\d{2}-\d{2}$/.test(paymentDate) ||
        isNaN(new Date(paymentDate).getTime()) ||
        new Date(paymentDate).toISOString().slice(0, 10) !== paymentDate
    ) {
        alert("Please enter a valid payment date.");
        return;
    }

    let feePeriod = "";
    let classCount = 0;

    if (student.feeType === "Monthly") {

        feePeriod = prompt(
            "Which month is this payment for?\nExample: December 2026"
        );

        if (feePeriod === null || !feePeriod.trim()) return;

        feePeriod = feePeriod.trim();

    } else {

        const classes = prompt(
            "How many classes does this payment cover?"
        );

        if (classes === null) return;

        classCount = Number(classes);

        if (
            !Number.isInteger(classCount) ||
            classCount <= 0
        ) {
            alert("Enter a valid number of classes.");
            return;
        }

    }

    const paymentMode = prompt(
        "Payment Mode: Cash / UPI / Bank",
        "Cash"
    );

    if (!paymentMode || !paymentMode.trim()) return;

    const remarks = prompt("Remarks (Optional):") || "";

    if (!Array.isArray(student.payments)) {
        student.payments = [];
    }

    student.payments.push({

        id: Date.now(),

        amount: amount,

        paymentDate: paymentDate,

        feePeriod: feePeriod,

        classCount: classCount,

        paymentMode: paymentMode.trim(),

        remarks: remarks.trim(),

        createdAt: new Date().toISOString()

    });

    saveHomeTuitionStudents();

    alert("Payment recorded successfully!");

}


/* =====================================
   PAYMENT BUTTON EVENT
===================================== */

const collectFeeButton =
    document.getElementById("collectFeeBtn");

if (collectFeeButton) {

    collectFeeButton.addEventListener(
        "click",
        collectStudentFee
    );

}



/* =====================================
   STEP 14.4 - PAYMENT ADJUSTMENT
   OLDEST FIRST
===================================== */

function calculatePerClassBalance(student) {

    const records = Array.isArray(student.classRecords)
        ? [...student.classRecords]
        : [];

    const payments = Array.isArray(student.payments)
        ? [...student.payments]
        : [];

    records.sort((a, b) =>
        new Date(a.classDate) - new Date(b.classDate)
    );

    payments.sort((a, b) =>
        new Date(a.paymentDate) - new Date(b.paymentDate)
    );

    let availablePayment = payments.reduce(
        (total, payment) =>
            total + Math.max(0, Number(payment.amount || 0)),
        0
    );

    let totalClassFees = 0;
    let totalAdjusted = 0;

    const adjustedRecords = records.map(record => {

        const fee = Math.max(0, Number(record.fee || 0));

        const paid = Math.min(fee, availablePayment);

        availablePayment -= paid;

        totalClassFees += fee;
        totalAdjusted += paid;

        return {
            ...record,
            paidAmount: paid,
            pendingAmount: fee - paid
        };

    });

    return {
        records: adjustedRecords,
        totalClasses: records.length,
        totalClassFees: totalClassFees,
        totalAdjusted: totalAdjusted,
        pendingFees: totalClassFees - totalAdjusted,
        advancePayment: availablePayment
    };

}


/* =====================================
   UPDATED STUDENT DASHBOARD
===================================== */

function updateStudentDashboard() {

    const active = homeTuitionStudents.filter(
        student => student.status === "Active"
    );

    const received = homeTuitionStudents.reduce(
        (total, student) => {

            const payments = Array.isArray(student.payments)
                ? student.payments
                : [];

            return total + payments.reduce(
                (sum, payment) =>
                    sum + Number(payment.amount || 0),
                0
            );

        },
        0
    );

    const pending = homeTuitionStudents.reduce(
        (total, student) => {

            if (student.feeType !== "Per Class") {
                return total;
            }

            return total +
                calculatePerClassBalance(student).pendingFees;

        },
        0
    );

    totalStudents.textContent =
        homeTuitionStudents.length;

    activeStudents.textContent =
        active.length;

    const receivedElement =
        document.getElementById("totalReceived");

    const pendingElement =
        document.getElementById("totalPending");

    if (receivedElement) {
        receivedElement.textContent =
            "₹" + received.toLocaleString("en-IN");
    }

    if (pendingElement) {
        pendingElement.textContent =
            "₹" + pending.toLocaleString("en-IN");
    }

}


/* =====================================
   STEP 13 - PAYMENT HISTORY
===================================== */

function showPaymentHistory() {

    if (homeTuitionStudents.length === 0) {
        alert("No student records found.");
        return;
    }

    const studentOptions = homeTuitionStudents.map(
        (student, index) =>
            (index + 1) + ". " + student.name
    ).join("\n");

    const choice = prompt(
        "SELECT STUDENT\n\n" +
        studentOptions +
        "\n\nEnter Student Number:"
    );

    if (choice === null) return;

    const index = Number(choice) - 1;

    if (
        !Number.isInteger(index) ||
        index < 0 ||
        index >= homeTuitionStudents.length
    ) {
        alert("Invalid student selection.");
        return;
    }

    const student = homeTuitionStudents[index];

    const payments = Array.isArray(student.payments)
        ? student.payments
        : [];

    if (payments.length === 0) {

        alert("No payment history found for " + student.name);

        return;
    }

    const sortedPayments = [...payments].sort(
        (a, b) =>
            new Date(b.paymentDate) -
            new Date(a.paymentDate)
    );

    let totalReceived = 0;

    let history = "";

    sortedPayments.forEach((payment, i) => {

        const amount = Number(payment.amount || 0);

        totalReceived += amount;

        history +=
            "\nPayment " + (i + 1) + "\n" +
            "Date: " + payment.paymentDate + "\n" +
            "Amount: ₹" + amount.toLocaleString("en-IN") + "\n" +
            "Fee Period: " +
            (payment.feePeriod || "Not Applicable") + "\n" +
            "Classes: " +
            (payment.classCount || "Not Applicable") + "\n" +
            "Mode: " + payment.paymentMode + "\n" +
            "Remarks: " + (payment.remarks || "-") +
            "\n----------------------\n";

    });

    alert(
        "PAYMENT HISTORY\n\n" +
        "Student: " + student.name + "\n" +
        "Class: " + student.className + "\n\n" +
        history +
        "\nTOTAL RECEIVED: ₹" +
        totalReceived.toLocaleString("en-IN")
    );

}


/* PAYMENT HISTORY BUTTON */

const paymentHistoryButton =
    document.getElementById("paymentHistoryBtn");

if (paymentHistoryButton) {

    paymentHistoryButton.addEventListener(
        "click",
        showPaymentHistory
    );

}

/* =====================================
   STEP 14 - PER CLASS RECORD SYSTEM
===================================== */

function addClassRecord() {

    const eligibleStudents = homeTuitionStudents.filter(
        student =>
            student.status === "Active" &&
            student.feeType === "Per Class"
    );

    if (eligibleStudents.length === 0) {
        alert("No active Per Class students found.");
        return;
    }

    const studentOptions = eligibleStudents.map(
        (student, index) =>
            (index + 1) + ". " +
            student.name + " - " +
            student.className
    ).join("\n");

    const choice = prompt(
        "SELECT STUDENT\n\n" +
        studentOptions +
        "\n\nEnter Student Number:"
    );

    if (choice === null) return;

    const index = Number(choice) - 1;

    if (
        !Number.isInteger(index) ||
        index < 0 ||
        index >= eligibleStudents.length
    ) {
        alert("Invalid student selection.");
        return;
    }

    const student = eligibleStudents[index];

    const today = new Date();

    const localToday =
        today.getFullYear() + "-" +
        String(today.getMonth() + 1).padStart(2, "0") + "-" +
        String(today.getDate()).padStart(2, "0");

    const classDate = prompt(
        "Enter Class Date (YYYY-MM-DD):",
        localToday
    );

    if (classDate === null) return;

    if (!isValidHomeTuitionDate(classDate)) {
        alert("Please enter a valid Class Date.");
        return;
    }

    const subject = prompt(
        "Enter Subject:",
        student.subject || ""
    );

    if (subject === null) return;

    const feeInput = prompt(
        "Enter Fee for This Class (₹):",
        student.feeAmount
    );

    if (feeInput === null) return;

    const fee = Number(feeInput);

    if (!Number.isFinite(fee) || fee <= 0) {
        alert("Please enter a valid class fee.");
        return;
    }

    const remarks = prompt(
        "Remarks (Optional):"
    );

    if (remarks === null) return;

    if (!Array.isArray(student.classRecords)) {
        student.classRecords = [];
    }

    student.classRecords.push({

        id: Date.now(),

        classDate: classDate,

        subject: subject.trim(),

        fee: fee,

        remarks: remarks.trim(),

        createdAt: new Date().toISOString()

    });

    saveHomeTuitionStudents();

    const totalClasses = student.classRecords.length;

    const totalClassFees = student.classRecords.reduce(
        (total, record) =>
            total + Number(record.fee || 0),
        0
    );

    alert(
        "CLASS RECORD SAVED!\n\n" +
        "Student: " + student.name + "\n" +
        "Class Date: " + classDate + "\n" +
        "Subject: " + subject + "\n" +
        "Class Fee: ₹" + fee + "\n\n" +
        "Total Classes: " + totalClasses + "\n" +
        "Total Class Fees: ₹" +
        totalClassFees.toLocaleString("en-IN")
    );

}


/* DATE VALIDATION */

function isValidHomeTuitionDate(dateString) {

    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
        return false;
    }

    const parts = dateString.split("-").map(Number);

    const date = new Date(
        parts[0],
        parts[1] - 1,
        parts[2]
    );

    return (
        date.getFullYear() === parts[0] &&
        date.getMonth() === parts[1] - 1 &&
        date.getDate() === parts[2]
    );

}


/* ADD CLASS RECORD BUTTON */

const addClassRecordButton =
    document.getElementById("addClassRecordBtn");

if (addClassRecordButton) {

    addClassRecordButton.addEventListener(
        "click",
        addClassRecord
    );

}

/* =====================================
   STEP 14.3 - CLASS HISTORY
===================================== */

function showClassHistory() {

    const eligibleStudents = homeTuitionStudents.filter(
        student =>
            student.feeType === "Per Class"
    );

    if (eligibleStudents.length === 0) {
        alert("No Per Class students found.");
        return;
    }

    const studentOptions = eligibleStudents.map(
        (student, index) =>
            (index + 1) + ". " + student.name
    ).join("\n");

    const choice = prompt(
        "SELECT STUDENT\n\n" +
        studentOptions +
        "\n\nEnter Student Number:"
    );

    if (choice === null) return;

    const index = Number(choice) - 1;

    if (
        !Number.isInteger(index) ||
        index < 0 ||
        index >= eligibleStudents.length
    ) {
        alert("Invalid student selection.");
        return;
    }

    const student = eligibleStudents[index];

    const records = Array.isArray(student.classRecords)
        ? student.classRecords
        : [];

    if (records.length === 0) {
        alert("No class records found for " + student.name);
        return;
    }

    const sortedRecords = [...records].sort(
        (a, b) =>
            new Date(b.classDate) - new Date(a.classDate)
    );

    let totalFees = 0;

    let history = "";

    sortedRecords.forEach((record, i) => {

        const fee = Number(record.fee || 0);

        totalFees += fee;

        history +=
            "\nClass " + (i + 1) + "\n" +
            "Date: " + record.classDate + "\n" +
            "Subject: " + (record.subject || "-") + "\n" +
            "Fee: ₹" + fee.toLocaleString("en-IN") + "\n" +
            "Remarks: " + (record.remarks || "-") +
            "\n----------------------\n";

    });

    alert(
        "CLASS HISTORY\n\n" +
        "Student: " + student.name + "\n" +
        "Class: " + student.className + "\n\n" +
        history +
        "\nTOTAL CLASSES: " + records.length +
        "\nTOTAL CLASS FEES: ₹" +
        totalFees.toLocaleString("en-IN")
    );

}


/* CLASS HISTORY BUTTON */

const classHistoryButton =
    document.getElementById("classHistoryBtn");

if (classHistoryButton) {

    classHistoryButton.addEventListener(
        "click",
        showClassHistory
    );

}

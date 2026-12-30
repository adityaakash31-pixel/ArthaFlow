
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


/* VIEW STUDENT PROFILE */

function viewStudentProfile(studentId) {

    const student = homeTuitionStudents.find(
        item => item.id === studentId
    );

    if (!student) return;

    alert(
        "STUDENT PROFILE\n\n" +
        "Name: " + student.name + "\n" +
        "Class: " + student.className + "\n" +
        "Fee Type: " + student.feeType + "\n" +
        "Fee Amount: ₹" + student.feeAmount + "\n" +
        "Joining Date: " + student.joiningDate + "\n" +
        "Status: " + student.status
    );

}


/* EDIT STUDENT */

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

    const newClass = prompt(
        "Student Class:",
        student.className
    );

    if (newClass === null || !newClass.trim()) return;

    const newFee = prompt(
        "Fee Amount:",
        student.feeAmount
    );

    if (newFee === null) return;

    const feeAmount = Number(newFee);

    if (!Number.isFinite(feeAmount) || feeAmount <= 0) {

        alert("Please enter a valid fee amount.");
        return;

    }

    student.name = newName.trim();

    student.className = newClass.trim();

    student.feeAmount = feeAmount;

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

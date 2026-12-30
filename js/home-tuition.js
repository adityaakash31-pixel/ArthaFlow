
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


/* DISPLAY STUDENTS */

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
            "Fee: ₹" + student.feeAmount;

        card.appendChild(name);
        card.appendChild(details);
        card.appendChild(fee);

        if (student.status === "Active") {

            const archiveBtn =
                document.createElement("button");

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

            const restoreBtn =
                document.createElement("button");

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


/* ADD STUDENT */

function addStudent() {

    const name = prompt("Enter Student Name:");

    if (!name || !name.trim()) return;

    const className = prompt("Enter Student Class:");

    if (!className || !className.trim()) return;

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

    const joiningDate = prompt(
        "Enter Joining Date (YYYY-MM-DD):"
    );

    if (!joiningDate) return;

    const student = {

        id: Date.now(),

        name: name.trim(),

        className: className.trim(),

        feeAmount: feeAmount,

        feeType:
            normalizedFeeType === "monthly"
                ? "Monthly"
                : "Per Class",

        joiningDate: joiningDate,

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

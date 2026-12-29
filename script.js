
let subjects = JSON.parse(
    localStorage.getItem("subjects")
) || [];

let timetable = JSON.parse(
    localStorage.getItem("timetable")
) || null;

let editIndex = -1;

const days = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday"
];

const periodCount = 6;

// Display subject list
function displaySubjects() {

    const list = document.getElementById("subjectList");
    list.innerHTML = "";

    if (subjects.length === 0) {
        list.textContent = "No subjects added.";
        return;
    }

    subjects.forEach((item, index) => {

        const div = document.createElement("div");
        div.className = "subject-item";

        const info = document.createElement("span");
        info.textContent =
            item.name + " - " + item.teacher +
            " (" + item.periods + " periods)";

        const actions = document.createElement("div");

        const edit = document.createElement("button");
        edit.textContent = "Edit";
        edit.className = "edit";
        edit.onclick = () => editSubject(index);

        const del = document.createElement("button");
        del.textContent = "Delete";
        del.className = "delete";
        del.onclick = () => deleteSubject(index);

        actions.append(edit, del);
        div.append(info, actions);

        list.appendChild(div);
    });
}

// Add subject
document.getElementById("subjectForm")
.addEventListener("submit", function(e) {

    e.preventDefault();

    const name = document.getElementById("subject")
        .value.trim();

    const teacher = document.getElementById("teacher")
        .value.trim();

    const periods = Number(
        document.getElementById("periods").value
    );

    if (!name || !teacher || periods < 1 ||
        periods > 30 || !Number.isInteger(periods)) {

        alert("Enter valid subject details.");
        return;
    }

    const newSubject = {
        name: name,
        teacher: teacher,
        periods: periods
    };

    if (editIndex === -1) {
        subjects.push(newSubject);
    } else {
        subjects[editIndex] = newSubject;
        editIndex = -1;

        document.getElementById("submitBtn")
            .textContent = "Add Subject";
    }

    saveSubjects();

    this.reset();

    displaySubjects();
});

// Edit subject
function editSubject(index) {

    const item = subjects[index];

    document.getElementById("subject").value = item.name;
    document.getElementById("teacher").value = item.teacher;
    document.getElementById("periods").value = item.periods;

    editIndex = index;

    document.getElementById("submitBtn")
        .textContent = "Update Subject";
}

// Delete subject
function deleteSubject(index) {

    if (confirm("Delete this subject?")) {

        subjects.splice(index, 1);

        saveSubjects();
        displaySubjects();

        timetable = null;
        localStorage.removeItem("timetable");

        document.getElementById("timetable").innerHTML =
            '<p class="message">Generate a new timetable.</p>';
    }
}

// Save subjects
function saveSubjects() {

    localStorage.setItem(
        "subjects",
        JSON.stringify(subjects)
    );
}

// Generate timetable
function generateTimetable() {

    if (subjects.length === 0) {
        alert("Please add subjects first.");
        return;
    }

    let total = 0;

    subjects.forEach(item => {
        total += Number(item.periods);
    });

    if (total > 30) {
        alert("Maximum 30 periods are available per week.");
        return;
    }

    let remaining = subjects.map(item => ({
        name: item.name,
        teacher: item.teacher,
        count: Number(item.periods)
    }));

    let schedule = [];

    // Create five working days
    for (let d = 0; d < 5; d++) {

        let row = [];
        let usedToday = [];

        // Create six periods
        for (let p = 0; p < periodCount; p++) {

            let available = remaining.filter(
                item => item.count > 0
            );

            if (available.length === 0) {
                row.push(null);
                continue;
            }

            // Prefer subjects not already used today
            let choices = available.filter(
                item => !usedToday.includes(item.name)
            );

            if (choices.length === 0) {
                choices = available;
            }

            // Choose subject with highest remaining periods
            choices.sort((a, b) => b.count - a.count);

            let max = choices[0].count;

            let best = choices.filter(
                item => item.count === max
            );

            let selected = best[
                Math.floor(Math.random() * best.length)
            ];

            row.push({
                name: selected.name,
                teacher: selected.teacher
            });

            selected.count--;

            usedToday.push(selected.name);
        }

        schedule.push(row);
    }

    timetable = schedule;

    displayTimetable();

    alert("Timetable generated successfully!");
}

// Display timetable
function displayTimetable() {

    const output = document.getElementById("timetable");

    if (!timetable) {
        output.textContent = "No timetable available.";
        return;
    }

    const table = document.createElement("table");

    const header = document.createElement("tr");

    const dayHeading = document.createElement("th");
    dayHeading.textContent = "Day";
    header.appendChild(dayHeading);

    for (let i = 1; i <= periodCount; i++) {

        const th = document.createElement("th");
        th.textContent = "Period " + i;
        header.appendChild(th);
    }

    table.appendChild(header);

    timetable.forEach((row, index) => {

        const tr = document.createElement("tr");

        const day = document.createElement("th");
        day.textContent = days[index];
        tr.appendChild(day);

        row.forEach(item => {

            const td = document.createElement("td");

            if (item) {

                const strong = document.createElement("strong");
                strong.textContent = item.name;

                const small = document.createElement("small");
                small.textContent = item.teacher;

                td.append(strong, small);

            } else {
                td.textContent = "Free Period";
            }

            tr.appendChild(td);
        });

        table.appendChild(tr);
    });

    output.innerHTML = "";
    output.appendChild(table);
}

// Save timetable
function saveTimetable() {

    if (!timetable) {
        alert("Generate timetable first.");
        return;
    }

    localStorage.setItem(
        "timetable",
        JSON.stringify(timetable)
    );

    alert("Timetable saved successfully!");
}

// Clear timetable
function clearTimetable() {

    if (confirm("Are you sure you want to clear the timetable?")) {

        timetable = null;

        localStorage.removeItem("timetable");

        document.getElementById("timetable").innerHTML =
            '<p class="message">Timetable cleared.</p>';
    }
}

// Load saved data when page opens
displaySubjects();

if (timetable) {
    displayTimetable();
}

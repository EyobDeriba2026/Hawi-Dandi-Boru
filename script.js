
"use strict";

// PASSWORDS
const PARENT_PASSWORD = "HDB 1";
const TEACHER_PASSWORD = "Mignot";

// DATABASE
let students = JSON.parse(localStorage.getItem("hdb_students") || "[]");
let grades = JSON.parse(localStorage.getItem("hdb_grades") || "[]");

let teacherLoggedIn = false;
let parentLoggedIn = false;

// SAVE DATA
function saveData() {
  localStorage.setItem("hdb_students", JSON.stringify(students));
  localStorage.setItem("hdb_grades", JSON.stringify(grades));
}

// PAGE NAVIGATION
function showPage(page) {
  ["home", "parent", "teacher"].forEach(id => {
    const element = document.getElementById(id);
    if (element) element.classList.add("hidden");
  });

  const selected = document.getElementById(page);

  if (!selected) {
    alert("Page hin argamne!");
    return;
  }

  selected.classList.remove("hidden");

  if (page === "parent") {
    parentLoggedIn = false;
    document.getElementById("parentPassword").value = "";
    document.getElementById("parentStudent").value = "";
    document.getElementById("parentMessage").textContent = "";
    document.getElementById("parentResults").innerHTML = "";
  }

  if (page === "teacher") {
    teacherLoggedIn = false;
    document.getElementById("teacherPassword").value = "";
    document.getElementById("teacherDashboard").classList.add("hidden");
    document.getElementById("teacherMessage").textContent = "";
  }
}

// PARENT LOGIN
function parentLogin() {
  const password = document.getElementById("parentPassword").value.trim();
  const id = document.getElementById("parentStudent").value.trim();

  const message = document.getElementById("parentMessage");
  const results = document.getElementById("parentResults");

  results.innerHTML = "";

  if (password !== PARENT_PASSWORD) {
    message.textContent = "Password sirrii miti!";
    return;
  }

  const student = students.find(s => s.id === id);

  if (!student) {
    message.textContent = "Barataan hin argamne!";
    return;
  }

  parentLoggedIn = true;
  message.textContent = "Maqaa: " + student.name;

  const studentGrades = grades.filter(g => g.studentId === id);

  if (studentGrades.length === 0) {
    results.textContent = "Qabxiin hin galmoofne.";
    return;
  }

  studentGrades.forEach(g => {
    const card = document.createElement("div");
    card.className = "result-card";

    const lines = [
      "Barnoota: " + g.subject,
      "Qormaata: " + g.exam,
      "Qabxii: " + g.score + "/100",
      "Guyyaa: " + g.date
    ];

    lines.forEach(line => {
      const p = document.createElement("p");
      p.textContent = line;
      card.appendChild(p);
    });

    results.appendChild(card);
  });
}

// TEACHER LOGIN
function teacherLogin() {
  const password = document.getElementById("teacherPassword").value.trim();

  if (password !== TEACHER_PASSWORD) {
    document.getElementById("teacherMessage").textContent =
      "Password barsiisaa sirrii miti!";
    return;
  }

  teacherLoggedIn = true;

  document.getElementById("teacherMessage").textContent =
    "Baga nagaan dhuftan, barsiisaa!";

  document.getElementById("teacherDashboard").classList.remove("hidden");

  updateStudentSelect();
  showStudents();
}

// ADD STUDENT
function addStudent() {
  if (!teacherLoggedIn) return;

  const id = document.getElementById("studentId").value.trim();
  const name = document.getElementById("studentName").value.trim();
  const studentClass = document.getElementById("studentClass").value.trim();

  if (!id || !name || !studentClass) {
    alert("Odeeffannoo hunda guuti!");
    return;
  }

  if (students.some(s => s.id === id)) {
    alert("Student ID kun duraan jira!");
    return;
  }

  students.push({ id, name, studentClass });

  saveData();
  updateStudentSelect();
  showStudents();

  document.getElementById("studentId").value = "";
  document.getElementById("studentName").value = "";
  document.getElementById("studentClass").value = "";

  alert("Barataan galmaa'eera!");
}

// UPDATE STUDENT SELECT
function updateStudentSelect() {
  const select = document.getElementById("gradeStudent");

  select.innerHTML = "";

  const first = document.createElement("option");
  first.value = "";
  first.textContent = "Barataa Filadhu";
  select.appendChild(first);

  students.forEach(s => {
    const option = document.createElement("option");
    option.value = s.id;
    option.textContent = s.name + " - " + s.id;
    select.appendChild(option);
  });
}

// SAVE GRADE
function saveGrade() {
  if (!teacherLoggedIn) return;

  const studentId = document.getElementById("gradeStudent").value;
  const subject = document.getElementById("subject").value;
  const exam = document.getElementById("examName").value.trim();
  const scoreText = document.getElementById("score").value;
  const score = Number(scoreText);

  if (!studentId || !exam || scoreText === "") {
    alert("Odeeffannoo hunda guuti!");
    return;
  }

  if (!Number.isFinite(score) || score < 0 || score > 100) {
    alert("Qabxiin 0 hanga 100 ta'uu qaba!");
    return;
  }

  const date = new Date().toLocaleDateString();

  const existing = grades.find(g =>
    g.studentId === studentId &&
    g.subject === subject &&
    g.exam.toLowerCase() === exam.toLowerCase()
  );

  if (existing) {
    existing.score = score;
    existing.date = date;
    alert("Qabxiin fooyya'eera!");
  } else {
    grades.push({ studentId, subject, exam, score, date });
    alert("Qabxiin galmaa'eera!");
  }

  saveData();

  document.getElementById("examName").value = "";
  document.getElementById("score").value = "";

  showStudents();
}

// SHOW STUDENTS
function showStudents() {
  const list = document.getElementById("studentList");

  list.innerHTML = "";

  students.forEach(s => {
    const card = document.createElement("div");
    card.className = "result-card";

    const p = document.createElement("p");
    p.textContent = s.name + " | ID: " + s.id +
      " | Kutaa: " + s.studentClass;

    card.appendChild(p);
    list.appendChild(card);
  });

  if (students.length === 0) {
    list.textContent = "Barataan hin jiru.";
  }
}

// LOGOUT
function logout() {
  teacherLoggedIn = false;

  document.getElementById("teacherDashboard").classList.add("hidden");
  document.getElementById("teacherPassword").value = "";

  showPage("home");
}

// LANGUAGE
const translations = {
  om: {
    subtitle: "Sirna Bulchiinsa Qabxii Barattootaa",
    language: "Afaan Filadhu",
    welcome: "Baga Nagaan Dhuftan!",
    parent: "Maatii Barataa",
    teacher: "Barsiisaa",
    login: "Seeni",
    register: "Galmeessa Barataa",
    grade: "Qabxii Galchuu",
    add: "Barataa Galmeessi",
    save: "Qabxii Olkaa'i",
    list: "Barattoota"
  },
  en: {
    subtitle: "Student Result Management System",
    language: "Choose Language",
    welcome: "Welcome!",
    parent: "Parent Portal",
    teacher: "Teacher Portal",
    login: "Login",
    register: "Student Registration",
    grade: "Enter Student Grade",
    add: "Register Student",
    save: "Save Grade",
    list: "Students"
  }
};

function changeLanguage() {
  const lang = document.getElementById("language").value;
  const t = translations[lang];

  document.getElementById("subtitle").textContent = t.subtitle;
  document.getElementById("languageLabel").textContent = t.language;
  document.getElementById("welcome").textContent = t.welcome;
  document.getElementById("parentButton").textContent = t.parent;
  document.getElementById("teacherButton").textContent = t.teacher;
  document.getElementById("parentTitle").textContent = t.parent;
  document.getElementById("teacherTitle").textContent = t.teacher;
  document.getElementById("parentLoginBtn").textContent = t.login;
  document.getElementById("teacherLoginBtn").textContent = t.login;
  document.getElementById("registerTitle").textContent = t.register;
  document.getElementById("gradeTitle").textContent = t.grade;
  document.getElementById("addStudentBtn").textContent = t.add;
  document.getElementById("saveGradeBtn").textContent = t.save;
  document.getElementById("studentListTitle").textContent = t.list;
}

// CONNECT ALL BUTTONS
document.addEventListener("DOMContentLoaded", function() {

  document.getElementById("parentButton")
    .addEventListener("click", () => showPage("parent"));

  document.getElementById("teacherButton")
    .addEventListener("click", () => showPage("teacher"));

  document.getElementById("parentLoginBtn")
    .addEventListener("click", parentLogin);

  document.getElementById("teacherLoginBtn")
    .addEventListener("click", teacherLogin);

  document.getElementById("addStudentBtn")
    .addEventListener("click", addStudent);

  document.getElementById("saveGradeBtn")
    .addEventListener("click", saveGrade);

  document.querySelectorAll(".back").forEach(button => {
    if (button.textContent.trim() === "Logout") {
      button.addEventListener("click", logout);
    } else {
      button.addEventListener("click", () => showPage("home"));
    }
  });

  document.getElementById("language")
    .addEventListener("change", changeLanguage);

  showPage("home");
});

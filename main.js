// مصفوفة لتخزين بيانات الطلاب المضافين
const studentsList = [];

// عناصر الواجهة (تأكدي من تطابق id العناصر في index.html)
const studentNameInput = document.getElementById("studentName");
const attendanceInput = document.getElementById("attendance");
const grade1Input = document.getElementById("grade1");
const grade2Input = document.getElementById("grade2");
const grade3Input = document.getElementById("grade3");
const addStudentBtn = document.getElementById("addStudentBtn");
const leniencyBtn = document.getElementById("leniencyBtn");
const errorBox = document.getElementById("errorBox");
const studentsListBox = document.getElementById("studentsListBox");
const reportBox = document.getElementById("reportBox");

// دالة مساعدة لإظهار أو إخفاء صندوق الخطأ
function showError(message) {
if (!errorBox) return;
errorBox.textContent = message;
errorBox.classList.remove("d-none");
}

function clearError() {
if (!errorBox) return;
errorBox.textContent = "";
errorBox.classList.add("d-none");
}

// دالة لتحديث عرض قائمة الطلاب المضافين
function renderStudentsList() {
if (!studentsListBox) return;

if (studentsList.length === 0) {
studentsListBox.innerHTML = `<p class="text-muted mb-0">لم يتم إضافة أي طالب بعد</p>`;
return;
}

const itemsHtml = studentsList
.map(
(student, index) => `<li class="list-group-item d-flex justify-content-between align-items-center"> <span><strong>${index + 1}. ${student.name}</strong> — حضور: ${student.attendance}%</span> <span class="badge bg-primary rounded-pill">متوسط: ${student.average.toFixed(2)}</span> </li>`
)
.join("");

studentsListBox.innerHTML = `<ul class="list-group">${itemsHtml}</ul>`;
}

// حدث الضغط على زر "إضافة طالب" مع try / catch
if (addStudentBtn) {
addStudentBtn.onclick = function () {
clearError();

try {
  const name = studentNameInput ? studentNameInput.value.trim() : "";
  const attendance = attendanceInput ? parseFloat(attendanceInput.value) : NaN;
  const g1 = grade1Input ? parseFloat(grade1Input.value) : NaN;
  const g2 = grade2Input ? parseFloat(grade2Input.value) : NaN;
  const g3 = grade3Input ? parseFloat(grade3Input.value) : NaN;

  if (!name) {
    throw new Error("من فضلك أدخلي اسم الطالب.");
  }

  if (
    Number.isNaN(attendance) ||
    attendance < 0 ||
    attendance > 100 ||
    Number.isNaN(g1) ||
    Number.isNaN(g2) ||
    Number.isNaN(g3) ||
    g1 < 0 ||
    g1 > 100 ||
    g2 < 0 ||
    g2 > 100 ||
    g3 < 0 ||
    g3 > 100
  ) {
    throw new Error("تأكدي من إدخال نسبة الحضور والدرجات بشكل صحيح بين 0 و 100.");
  }

  const average = (g1 + g2 + g3) / 3;

  studentsList.push({
    name,
    attendance,
    grades: [g1, g2, g3],
    average
  });

  renderStudentsList();

  if (studentNameInput) studentNameInput.value = "";
  if (attendanceInput) attendanceInput.value = "";
  if (grade1Input) grade1Input.value = "";
  if (grade2Input) grade2Input.value = "";
  if (grade3Input) grade3Input.value = "";
} catch (err) {
  showError(err.message);
}
};
}

// حدث الضغط على زر تطبيق لجنة الرأفة
if (leniencyBtn) {
leniencyBtn.onclick = function () {
clearError();

try {
  if (studentsList.length === 0) {
    throw new Error("أضيفي طلاباً أولاً قبل تطبيق لجنة الرأفة.");
  }

  // الطلاب المتعثرون ضمن الفئة (40 - 49) والالتزام بالحضور >= 75%
  const strugglingStudents = studentsList.filter(
    (student) => student.average >= 40 && student.average < 50 && student.attendance >= 75
  );

  const adjustedStudents = strugglingStudents.map((student) => {
    const bonus = Math.min(5, 50 - student.average);
    const adjustedAvg = Math.min(50, student.average + bonus);

    return {
      name: student.name,
      oldAverage: student.average,
      newAverage: adjustedAvg
    };
  });

  // جمع المتوسطات الجديدة وحساب المتوسط العام بعد الرأفة مع منع القسمة على صفر
  const totalAdjusted = adjustedStudents.reduce((sum, item) => sum + item.newAverage, 0);
  const overallAdjustedAverage = adjustedStudents.length === 0 ? 0 : totalAdjusted / adjustedStudents.length;

  // عرض التقرير النهائي على الشاشة باستخدام قوالب النصوص
  const namesListText =
    adjustedStudents.length > 0
    ? adjustedStudents
          .map(
            (item) =>
              `<li><strong>${item.name}</strong> (المتوسط بعد الرأفة: ${item.newAverage.toFixed(2)})</li>`
          )
          .join("")
      : `<li class="text-muted">(40 - 49). لا يوجد طلاب متعثرون ضمن الفئة</li>`;

  if (reportBox) {
    reportBox.innerHTML = `
      <div class="border rounded p-3 bg-light">
        <p class="mb-2"><strong>تقرير لجنة الرأفة للطلاب المتعثرين</strong></p>
        <p class="mb-2">عدد المستفيدين: <strong>${adjustedStudents.length}</strong></p>
        <p class="mb-2">المتوسط العام للمستفيدين بعد الرأفة: <strong>${overallAdjustedAverage.toFixed(2)}</strong></p>
        <ul class="mb-0">${namesListText}</ul>
      </div>
    `;
  }
} catch (err) {
  showError(err.message);
}
};
}

// عرض الحالة الابتدائية للقائمة عند فتح الصفحة
renderStudentsList();
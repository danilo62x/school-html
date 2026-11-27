/* ===== School store — mirrors React useSchoolStore (zustand persist). =====
   Persist key "sc-school": students/classes/teachers/grades/attendance/tuition + filters.
   Subjects/announcements are static (seeded from Data on every load). */
(function (global) {
  const STORAGE_KEY = 'sc-school';
  const D = global.Data;
  const photo = D.photo;

  const DEFAULT_FILTERS = { query: '', classId: '', status: '' };

  // deep clone of seed arrays so mutations never touch Data.*
  const clone = (v) => JSON.parse(JSON.stringify(v));

  let state = {
    students: clone(D.STUDENTS),
    classes: clone(D.CLASSES),
    teachers: clone(D.TEACHERS),
    subjects: clone(D.SUBJECTS),
    grades: clone(D.GRADES),
    attendance: clone(D.ATTENDANCE),
    tuition: clone(D.TUITION),
    announcements: clone(D.ANNOUNCEMENTS),
    filters: { ...DEFAULT_FILTERS },
  };

  const listeners = new Set();
  let seq = 1000;
  const nextId = () => ++seq;

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const p = JSON.parse(raw);
      if (p.students) state.students = p.students;
      if (p.classes) state.classes = p.classes;
      if (p.teachers) state.teachers = p.teachers;
      if (p.grades) state.grades = p.grades;
      if (p.attendance) state.attendance = p.attendance;
      if (p.tuition) state.tuition = p.tuition;
      if (p.filters) state.filters = { ...DEFAULT_FILTERS, ...p.filters };
    } catch (_) {}
  }

  function persist() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          students: state.students,
          classes: state.classes,
          teachers: state.teachers,
          grades: state.grades,
          attendance: state.attendance,
          tuition: state.tuition,
          filters: state.filters,
        })
      );
    } catch (_) {}
  }

  function emit() {
    persist();
    listeners.forEach((cb) => cb(state));
  }

  function subscribe(cb) {
    listeners.add(cb);
    return () => listeners.delete(cb);
  }
  function get() {
    return state;
  }

  // ---- Students ---------------------------------------------------------
  function addStudent(s) {
    const id = nextId();
    const student = { ...s, id, photo: photo(`s${id}`) };
    state.students = [student, ...state.students];
    emit();
    return student;
  }
  function updateStudent(id, patch) {
    state.students = state.students.map((s) => (s.id === id ? { ...s, ...patch } : s));
    emit();
  }
  function removeStudent(id) {
    state.students = state.students.filter((s) => s.id !== id);
    emit();
  }

  // ---- Classes ----------------------------------------------------------
  function addClass(c) {
    const id = nextId();
    const cls = { ...c, id };
    state.classes = [...state.classes, cls];
    emit();
    return cls;
  }
  function updateClass(id, patch) {
    state.classes = state.classes.map((c) => (c.id === id ? { ...c, ...patch } : c));
    emit();
  }

  // ---- Teachers ---------------------------------------------------------
  function addTeacher(t) {
    const id = nextId();
    const teacher = { ...t, id, photo: photo(`t${id}`) };
    state.teachers = [teacher, ...state.teachers];
    emit();
    return teacher;
  }
  function updateTeacher(id, patch) {
    state.teachers = state.teachers.map((t) => (t.id === id ? { ...t, ...patch } : t));
    emit();
  }
  function removeTeacher(id) {
    state.teachers = state.teachers.filter((t) => t.id !== id);
    emit();
  }

  // ---- Grades -----------------------------------------------------------
  function setGrade(studentId, subjectId, bimester, score) {
    const exists = state.grades.some(
      (g) => g.studentId === studentId && g.subjectId === subjectId && g.bimester === bimester
    );
    if (exists) {
      state.grades = state.grades.map((g) =>
        g.studentId === studentId && g.subjectId === subjectId && g.bimester === bimester
          ? { ...g, score }
          : g
      );
    } else {
      state.grades = [...state.grades, { studentId, subjectId, bimester, score }];
    }
    emit();
  }

  // ---- Attendance -------------------------------------------------------
  function setAttendance(studentId, date, status) {
    const exists = state.attendance.some((a) => a.studentId === studentId && a.date === date);
    if (exists) {
      state.attendance = state.attendance.map((a) =>
        a.studentId === studentId && a.date === date ? { ...a, status } : a
      );
    } else {
      state.attendance = [...state.attendance, { studentId, date, status }];
    }
    emit();
  }

  // ---- Tuition ----------------------------------------------------------
  function registerPayment(tuitionId) {
    const today = new Date().toISOString().slice(0, 10);
    state.tuition = state.tuition.map((tt) =>
      tt.id === tuitionId ? { ...tt, status: 'paid', paidAt: today } : tt
    );
    emit();
  }

  // ---- Filters ----------------------------------------------------------
  function setFilters(patch) {
    state.filters = { ...state.filters, ...patch };
    emit();
  }
  function resetFilters() {
    state.filters = { ...DEFAULT_FILTERS };
    emit();
  }

  function reset() {
    state = {
      students: clone(D.STUDENTS),
      classes: clone(D.CLASSES),
      teachers: clone(D.TEACHERS),
      subjects: clone(D.SUBJECTS),
      grades: clone(D.GRADES),
      attendance: clone(D.ATTENDANCE),
      tuition: clone(D.TUITION),
      announcements: clone(D.ANNOUNCEMENTS),
      filters: { ...DEFAULT_FILTERS },
    };
    emit();
  }

  load();

  global.School = {
    get,
    subscribe,
    addStudent,
    updateStudent,
    removeStudent,
    addClass,
    updateClass,
    addTeacher,
    updateTeacher,
    removeTeacher,
    setGrade,
    setAttendance,
    registerPayment,
    setFilters,
    resetFilters,
    reset,
  };
})(window);

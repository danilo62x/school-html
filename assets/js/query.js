/* ===== Query helpers — mirrors React data/query.ts =====
   Pure functions over the School store collections (lookups, filters,
   grade matrices, report cards, attendance grids, tuition, metrics). */
(function (global) {
  const average = (vals) => global.Format.average(vals);

  const PASSING_AVERAGE = 6;

  // ---- Lookups ----------------------------------------------------------
  function className(classes, id) {
    const c = classes.find((c) => c.id === id);
    return c ? c.name : '—';
  }
  function teacherName(teachers, id) {
    const t = teachers.find((t) => t.id === id);
    return t ? t.name : '—';
  }
  function subjectName(subjects, id) {
    const s = subjects.find((s) => s.id === id);
    return s ? s.name : '—';
  }
  function studentName(students, id) {
    const s = students.find((s) => s.id === id);
    return s ? s.name : '—';
  }

  // ---- Students ---------------------------------------------------------
  function filterStudents(list, f) {
    f = f || {};
    let out = list;
    if (f.query) {
      const q = f.query.trim().toLowerCase();
      out = out.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.registration.toLowerCase().includes(q) ||
          s.guardian.name.toLowerCase().includes(q)
      );
    }
    if (f.classId !== undefined && f.classId !== '') out = out.filter((s) => s.classId === Number(f.classId));
    if (f.status) out = out.filter((s) => s.status === f.status);
    return out;
  }

  function paginate(list, page, pageSize) {
    const start = (page - 1) * pageSize;
    return list.slice(start, start + pageSize);
  }

  function pageCount(total, perPage) {
    return Math.max(1, Math.ceil(total / perPage));
  }

  function studentsInClass(students, classId) {
    return students.filter((s) => s.classId === classId);
  }

  // ---- Grades -----------------------------------------------------------
  function findGrade(grades, studentId, subjectId, bimester) {
    return grades.find((g) => g.studentId === studentId && g.subjectId === subjectId && g.bimester === bimester);
  }

  function classGrades(grades, students, classId, subjectId, bimester) {
    return studentsInClass(students, classId).map((student) => ({
      student,
      grade: findGrade(grades, student.id, subjectId, bimester),
    }));
  }

  function subjectAverage(grades, studentId, subjectId) {
    const scores = grades
      .filter((g) => g.studentId === studentId && g.subjectId === subjectId && g.score != null)
      .map((g) => g.score);
    return average(scores);
  }

  function reportCard(grades, student, cls, subjects) {
    return cls.subjectIds.map((subjectId) => {
      const subject = subjects.find((s) => s.id === subjectId);
      const byBimester = {};
      [1, 2, 3, 4].forEach((b) => {
        const g = findGrade(grades, student.id, subjectId, b);
        byBimester[b] = g && g.score != null ? g.score : null;
      });
      const avg = subjectAverage(grades, student.id, subjectId);
      return { subject, byBimester, average: avg, passing: avg >= PASSING_AVERAGE };
    });
  }

  function studentOverall(grades, studentId) {
    const scores = grades.filter((g) => g.studentId === studentId && g.score != null).map((g) => g.score);
    return average(scores);
  }

  function subjectAverageSeries(grades, subjects) {
    return subjects.map((subject) => {
      const scores = grades.filter((g) => g.subjectId === subject.id && g.score != null).map((g) => g.score);
      return { subject: subject.name, average: average(scores) };
    });
  }

  // ---- Attendance -------------------------------------------------------
  function attendanceByClass(attendance, students, classId, date) {
    return studentsInClass(students, classId).map((student) => ({
      student,
      record: attendance.find((a) => a.studentId === student.id && a.date === date),
    }));
  }

  function attendanceForStudent(attendance, studentId) {
    return attendance.filter((a) => a.studentId === studentId).sort((a, b) => (a.date < b.date ? 1 : -1));
  }

  function attendanceRate(attendance, studentId) {
    const list = studentId != null ? attendance.filter((a) => a.studentId === studentId) : attendance;
    if (list.length === 0) return 0;
    const present = list.filter((a) => a.status === 'present').length;
    return Math.round((present / list.length) * 100);
  }

  // ---- Tuition ----------------------------------------------------------
  function tuitionForStudent(tuition, studentId) {
    return tuition.filter((tt) => tt.studentId === studentId).sort((a, b) => (a.competence < b.competence ? 1 : -1));
  }

  function overdueTuition(tuition) {
    return tuition.filter((tt) => tt.status === 'overdue');
  }

  function defaultRate(tuition, students) {
    if (students.length === 0) return 0;
    const inDebt = new Set(tuition.filter((tt) => tt.status === 'overdue').map((tt) => tt.studentId));
    return Math.round((inDebt.size / students.length) * 100);
  }

  function revenue(tuition, status) {
    return tuition.filter((tt) => (status ? tt.status === status : true)).reduce((s, tt) => s + tt.amount, 0);
  }

  // ---- Dashboard metrics ------------------------------------------------
  function computeMetrics(students, classes, attendance, grades, tuition) {
    const overallScores = grades.filter((g) => g.score != null).map((g) => g.score);
    return {
      activeStudents: students.filter((s) => s.status === 'active' || s.status === 'overdue').length,
      classes: classes.length,
      avgAttendance: attendanceRate(attendance),
      defaultRate: defaultRate(tuition, students),
      overallAverage: average(overallScores),
    };
  }

  function enrollmentSeries() {
    return global.Data.ENROLLMENT_SERIES;
  }

  // ---- Generic table helpers (search/sort) ------------------------------
  function getValue(row, key) {
    return key.split('.').reduce((o, k) => (o == null ? o : o[k]), row);
  }
  function searchRows(list, query, keys) {
    const q = (query || '').trim().toLowerCase();
    if (!q) return list;
    return list.filter((row) => keys.some((k) => {
      const v = getValue(row, k);
      return v != null && String(v).toLowerCase().includes(q);
    }));
  }
  function sortRows(list, key, dir) {
    if (!key) return list;
    const out = [...list];
    out.sort((a, b) => {
      const av = getValue(a, key);
      const bv = getValue(b, key);
      if (av == null) return 1;
      if (bv == null) return -1;
      if (typeof av === 'number' && typeof bv === 'number') return dir === 'desc' ? bv - av : av - bv;
      const cmp = String(av).localeCompare(String(bv));
      return dir === 'desc' ? -cmp : cmp;
    });
    return out;
  }

  global.Query = {
    PASSING_AVERAGE,
    className,
    teacherName,
    subjectName,
    studentName,
    filterStudents,
    paginate,
    pageCount,
    studentsInClass,
    findGrade,
    classGrades,
    subjectAverage,
    reportCard,
    studentOverall,
    subjectAverageSeries,
    attendanceByClass,
    attendanceForStudent,
    attendanceRate,
    tuitionForStudent,
    overdueTuition,
    defaultRate,
    revenue,
    computeMetrics,
    enrollmentSeries,
    searchRows,
    sortRows,
  };
})(window);

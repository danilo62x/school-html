/* ===== Mock domain data — mirrors React data/mock.ts =====
   Deterministic generators so the dataset is identical to the React/Vue twins.
   Exposes Data.* arrays + a few formatting passthroughs used by layout helpers. */
(function (global) {
  // Curated Unsplash sets por tema (IDs verificados). Professores e alunos mostram
  // pessoas reais; imagens de sala de aula/livros ilustram o tema educacional.
  const IMG = {
    education: ['1580582932707-520aed937b7b', '1503676260728-1c00da094a0b', '1497633762265-9d179a990aa6', '1588072432836-e10032774350', '1509062522246-3755977927d7', '1546410531-bb4caa6b424d', '1456513080510-7bf3a84b82f8', '1427504494785-3a9ca7044f45', '1516979187457-637abb4f9353', '1565022536102-f7645c84354a', '1543269865-cbf427effbad'],
    people: ['1500648767791-00dcc994a43e', '1494790108377-be9c29b29330', '1507003211169-0a1dd7228f2d', '1438761681033-6461ffad8d80', '1633332755192-727a05c4013d', '1573496359142-b8d87734a5a2'],
  };
  function imgHash(s) { s = String(s); var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
  function unsplash(id, w, h) {
    return `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&q=70&auto=format`;
  }
  /** Avatar de pessoa (professor/aluno) — determinístico por seed. */
  const photo = (seed) => unsplash(IMG.people[imgHash('sc-' + seed) % IMG.people.length], 160, 160);
  /** Imagem educacional — determinístico por seed. */
  const eduPhoto = (seed, w, h) => unsplash(IMG.education[imgHash('edu-' + seed) % IMG.education.length], w || 640, h || 400);

  // ---- Subjects ---------------------------------------------------------
  const SUBJECTS = [
    { id: 1, name: 'Português', code: 'POR', weeklyHours: 5 },
    { id: 2, name: 'Matemática', code: 'MAT', weeklyHours: 5 },
    { id: 3, name: 'Ciências', code: 'CIE', weeklyHours: 4 },
    { id: 4, name: 'História', code: 'HIS', weeklyHours: 3 },
    { id: 5, name: 'Geografia', code: 'GEO', weeklyHours: 3 },
    { id: 6, name: 'Inglês', code: 'ING', weeklyHours: 2 },
    { id: 7, name: 'Artes', code: 'ART', weeklyHours: 2 },
    { id: 8, name: 'Educação Física', code: 'EDF', weeklyHours: 2 },
  ];

  // ---- Teachers ---------------------------------------------------------
  const TEACHERS = [
    { id: 1, name: 'Helena Costa', photo: photo('t1'), email: 'helena.costa@escola.com', phone: '+55 11 98010-1001', subjectIds: [1, 6], hiredAt: '2018-02-12' },
    { id: 2, name: 'Rafael Moura', photo: photo('t2'), email: 'rafael.moura@escola.com', phone: '+55 11 98010-1002', subjectIds: [2], hiredAt: '2016-08-01' },
    { id: 3, name: 'Beatriz Lima', photo: photo('t3'), email: 'beatriz.lima@escola.com', phone: '+55 11 98010-1003', subjectIds: [3], hiredAt: '2019-03-04' },
    { id: 4, name: 'Carlos Tavares', photo: photo('t4'), email: 'carlos.tavares@escola.com', phone: '+55 11 98010-1004', subjectIds: [4, 5], hiredAt: '2015-02-09' },
    { id: 5, name: 'Mariana Reis', photo: photo('t5'), email: 'mariana.reis@escola.com', phone: '+55 11 98010-1005', subjectIds: [6], hiredAt: '2021-02-15' },
    { id: 6, name: 'Diego Fonseca', photo: photo('t6'), email: 'diego.fonseca@escola.com', phone: '+55 11 98010-1006', subjectIds: [7], hiredAt: '2020-07-20' },
    { id: 7, name: 'Patrícia Nunes', photo: photo('t7'), email: 'patricia.nunes@escola.com', phone: '+55 11 98010-1007', subjectIds: [8], hiredAt: '2017-02-06' },
    { id: 8, name: 'André Vasconcelos', photo: photo('t8'), email: 'andre.vasconcelos@escola.com', phone: '+55 11 98010-1008', subjectIds: [2, 3], hiredAt: '2014-02-10' },
    { id: 9, name: 'Luana Barros', photo: photo('t9'), email: 'luana.barros@escola.com', phone: '+55 11 98010-1009', subjectIds: [1, 4], hiredAt: '2022-02-14' },
    { id: 10, name: 'Tiago Almeida', photo: photo('t10'), email: 'tiago.almeida@escola.com', phone: '+55 11 98010-1010', subjectIds: [5, 6], hiredAt: '2019-08-19' },
    { id: 11, name: 'Vanessa Pires', photo: photo('t11'), email: 'vanessa.pires@escola.com', phone: '+55 11 98010-1011', subjectIds: [3, 7], hiredAt: '2020-02-10' },
    { id: 12, name: 'Gustavo Ramos', photo: photo('t12'), email: 'gustavo.ramos@escola.com', phone: '+55 11 98010-1012', subjectIds: [2, 8], hiredAt: '2016-02-22' },
  ];

  const CORE = [1, 2, 3, 4, 5, 6]; // common subject set for most classes

  // ---- Classes (turmas) -------------------------------------------------
  const CLASSES = [
    { id: 1, name: '5º Ano A', grade: '5º Ano', shift: 'morning', room: 'Sala 12', teacherId: 1, subjectIds: [...CORE, 7, 8] },
    { id: 2, name: '5º Ano B', grade: '5º Ano', shift: 'afternoon', room: 'Sala 13', teacherId: 9, subjectIds: [...CORE, 7, 8] },
    { id: 3, name: '6º Ano A', grade: '6º Ano', shift: 'morning', room: 'Sala 21', teacherId: 2, subjectIds: [...CORE, 7] },
    { id: 4, name: '7º Ano A', grade: '7º Ano', shift: 'morning', room: 'Sala 22', teacherId: 3, subjectIds: [...CORE, 8] },
    { id: 5, name: '8º Ano A', grade: '8º Ano', shift: 'afternoon', room: 'Sala 23', teacherId: 4, subjectIds: [...CORE] },
    { id: 6, name: '9º Ano A', grade: '9º Ano', shift: 'morning', room: 'Sala 24', teacherId: 8, subjectIds: [...CORE] },
    { id: 7, name: '1ª Série EM', grade: 'Ensino Médio', shift: 'morning', room: 'Sala 31', teacherId: 10, subjectIds: [...CORE, 7] },
    { id: 8, name: '2ª Série EM', grade: 'Ensino Médio', shift: 'evening', room: 'Sala 32', teacherId: 12, subjectIds: [...CORE] },
  ];

  // ---- Students ---------------------------------------------------------
  const FIRST = ['Ana', 'Pedro', 'Júlia', 'Lucas', 'Sofia', 'Gabriel', 'Laura', 'Matheus', 'Manuela', 'Davi', 'Isabela', 'Bernardo', 'Alice', 'Enzo', 'Helena', 'Theo', 'Valentina', 'Miguel', 'Lívia', 'Arthur', 'Maria', 'Heitor', 'Cecília', 'Bryan', 'Antônia', 'Felipe', 'Heloísa', 'Samuel', 'Mariana', 'Caio'];
  const LAST = ['Silva', 'Santos', 'Oliveira', 'Souza', 'Pereira', 'Costa', 'Rodrigues', 'Almeida', 'Nascimento', 'Carvalho', 'Gomes', 'Martins', 'Araújo', 'Melo', 'Barbosa'];
  const RELATIONS = ['mother', 'father', 'guardian'];

  function statusFor(i) {
    if (i % 11 === 5) return 'transferred';
    if (i % 7 === 3) return 'overdue';
    return 'active';
  }

  const pad = (n, len) => String(n).padStart(len, '0');

  const STUDENTS = Array.from({ length: 30 }, (_, idx) => {
    const i = idx + 1;
    const first = FIRST[idx % FIRST.length];
    const last = LAST[(idx * 3) % LAST.length];
    const name = `${first} ${last}`;
    const classId = CLASSES[idx % CLASSES.length].id;
    const guardianFirst = FIRST[(idx + 7) % FIRST.length];
    const birthYear = 2006 + (idx % 8);
    const slug = `${first}.${last}`.toLowerCase();
    return {
      id: i,
      name,
      registration: `2024-${pad(100 + i, 4)}`,
      photo: photo(`s${i}`),
      classId,
      guardian: {
        name: `${guardianFirst} ${last}`,
        relation: RELATIONS[idx % RELATIONS.length],
        phone: `+55 11 9${pad(7000 + i, 4)}-${pad(1000 + i, 4)}`,
        email: `${slug}.resp@email.com`,
      },
      phone: `+55 11 9${pad(8000 + i, 4)}-${pad(2000 + i, 4)}`,
      email: `${slug}@aluno.escola.com`,
      status: statusFor(idx),
      birthDate: `${birthYear}-${pad((idx % 12) + 1, 2)}-${pad((idx % 27) + 1, 2)}`,
      enrolledAt: `${2020 + (idx % 4)}-02-${pad((idx % 25) + 1, 2)}`,
    };
  });

  // ---- Grades (deterministic, per student/subject/bimester) -------------
  const BIMESTERS = [1, 2, 3, 4];

  function scoreFor(studentId, subjectId, bimester) {
    if (bimester === 4 && (studentId + subjectId) % 3 === 0) return null;
    const base = 6 + ((studentId * 7 + subjectId * 3 + bimester * 2) % 40) / 10; // 6.0–9.9
    return Math.round(base * 10) / 10;
  }

  const GRADES = STUDENTS.flatMap((student) => {
    const cls = CLASSES.find((c) => c.id === student.classId);
    return cls.subjectIds.flatMap((subjectId) =>
      BIMESTERS.map((bimester) => ({
        studentId: student.id,
        subjectId,
        bimester,
        score: scoreFor(student.id, subjectId, bimester),
      }))
    );
  });

  // ---- Attendance (last 12 school days, per student) --------------------
  const ATTENDANCE_DATES = (() => {
    const out = [];
    const d = new Date('2026-05-29T00:00:00');
    while (out.length < 12) {
      const day = d.getDay();
      if (day !== 0 && day !== 6) out.unshift(d.toISOString().slice(0, 10));
      d.setDate(d.getDate() - 1);
    }
    return out;
  })();

  function attendanceFor(studentId, dateIdx) {
    const seed = (studentId * 13 + dateIdx * 5) % 20;
    if (seed === 0) return 'absent';
    if (seed === 7) return 'justified';
    return 'present';
  }

  const ATTENDANCE = STUDENTS.flatMap((student) =>
    ATTENDANCE_DATES.map((date, dateIdx) => ({
      studentId: student.id,
      date,
      status: attendanceFor(student.id, dateIdx),
    }))
  );

  // ---- Tuition (mensalidades, per student per competence) ---------------
  const COMPETENCES = ['2026-02', '2026-03', '2026-04', '2026-05'];
  const AMOUNTS = {
    '5º Ano': 980,
    '6º Ano': 1020,
    '7º Ano': 1020,
    '8º Ano': 1080,
    '9º Ano': 1080,
    'Ensino Médio': 1240,
  };

  function tuitionStatus(studentStatus, monthIdx, sid) {
    if (monthIdx < 3) return 'paid';
    if (studentStatus === 'overdue') return 'overdue';
    return (sid + monthIdx) % 4 === 0 ? 'pending' : 'paid';
  }

  const TUITION = (() => {
    let id = 1;
    return STUDENTS.flatMap((student) => {
      const cls = CLASSES.find((c) => c.id === student.classId);
      const amount = AMOUNTS[cls.grade] != null ? AMOUNTS[cls.grade] : 1000;
      return COMPETENCES.map((competence, monthIdx) => {
        const status = tuitionStatus(student.status, monthIdx, student.id);
        const parts = competence.split('-');
        const y = parts[0];
        const m = parts[1];
        return {
          id: id++,
          studentId: student.id,
          competence,
          amount,
          status,
          dueDate: `${y}-${m}-10`,
          paidAt: status === 'paid' ? `${y}-${m}-${pad((student.id % 8) + 3, 2)}` : null,
        };
      });
    });
  })();

  // ---- Announcements ----------------------------------------------------
  const ANNOUNCEMENTS = [
    { id: 1, title: 'Reunião de pais e mestres', body: 'A reunião do 2º bimestre acontecerá no dia 12/06, às 19h, no auditório.', kind: 'event', date: '2026-05-28', author: 'Coordenação' },
    { id: 2, title: 'Entrega de boletins', body: 'Os boletins do 2º bimestre estarão disponíveis a partir de 20/06.', kind: 'info', date: '2026-05-26', author: 'Secretaria' },
    { id: 3, title: 'Vacinação na escola', body: 'Campanha de vacinação para alunos do fundamental no dia 05/06. Traga a carteirinha.', kind: 'info', date: '2026-05-22', author: 'Enfermaria' },
    { id: 4, title: 'Mensalidades em atraso', body: 'Famílias com pendências financeiras devem procurar a secretaria para renegociação.', kind: 'warning', date: '2026-05-20', author: 'Financeiro' },
    { id: 5, title: 'Festa Junina 2026', body: 'Nossa tradicional festa junina será no dia 21/06. Inscrições de barracas abertas.', kind: 'event', date: '2026-05-18', author: 'Direção' },
  ];

  // ---- Dashboard series (pre-computed) ----------------------------------
  const ENROLLMENT_SERIES = {
    categories: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun'],
    enrollments: [4, 18, 12, 7, 5, 9],
  };

  global.Data = {
    photo,
    SUBJECTS,
    TEACHERS,
    CLASSES,
    STUDENTS,
    GRADES,
    ATTENDANCE,
    ATTENDANCE_DATES,
    TUITION,
    ANNOUNCEMENTS,
    ENROLLMENT_SERIES,
    // formatting passthroughs (mirror Data.* used by lms layout helpers)
    formatCurrency: (v, lang) => global.Format.formatCurrency(v, lang),
    formatDate: (v, lang) => global.Format.formatDate(v, lang),
    formatCompetence: (v, lang) => global.Format.formatCompetence(v, lang),
  };
})(window);

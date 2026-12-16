const STORAGE_KEY = "aplikasi-tugas-relawan-v1";
const app = document.getElementById("app");
const toastElement = document.getElementById("toast");
const today = new Date();
const isoDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};
const offsetDate = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return isoDate(date);
};

function seedData() {
  return {
    users: [
      { id: "coord", name: "Nadia Putri", email: "koordinator@relawan.id", password: "admin123", role: "coordinator", phone: "0812-3456-7890" },
      { id: "vol1", name: "Andi Pratama", email: "relawan@relawan.id", password: "relawan123", role: "volunteer", phone: "0813-2233-4455" },
      { id: "vol2", name: "Siti Rahma", email: "siti@relawan.id", password: "relawan123", role: "volunteer", phone: "0812-7788-9900" },
      { id: "vol3", name: "Budi Santoso", email: "budi@relawan.id", password: "relawan123", role: "volunteer", phone: "0857-1234-5678" }
    ],
    tasks: [
      { id: "TGS-1042", title: "Distribusi paket sembako", location: "Kelurahan Sukamaju, Bandung", date: offsetDate(1), volunteerId: "vol1", status: "inprogress", description: "Membantu menyalurkan paket sembako kepada keluarga yang membutuhkan." },
      { id: "TGS-1041", title: "Pendataan warga terdampak", location: "Desa Mekarsari, Garut", date: offsetDate(2), volunteerId: "vol2", status: "pending", description: "Mendata kebutuhan warga dan memastikan informasi penerima bantuan." },
      { id: "TGS-1040", title: "Pembersihan lingkungan", location: "Kecamatan Cisarua, Bogor", date: offsetDate(-1), volunteerId: "vol3", status: "done", description: "Gotong royong membersihkan area umum setelah hujan deras." },
      { id: "TGS-1039", title: "Posko layanan kesehatan", location: "Desa Cibiru, Bandung", date: offsetDate(3), volunteerId: "vol1", status: "pending", description: "Membantu registrasi warga dan pengaturan antrean di posko." }
    ],
    reports: [
      { id: "LPR-2031", taskId: "TGS-1040", volunteerId: "vol3", date: offsetDate(-1), aid: "15 kantong sampah, 8 sarung tangan", beneficiaries: 12, notes: "Area sekitar balai desa sudah dibersihkan bersama warga.", status: "approved" },
      { id: "LPR-2030", taskId: "TGS-1042", volunteerId: "vol1", date: offsetDate(0), aid: "25 paket sembako", beneficiaries: 0, notes: "Persiapan distribusi sudah selesai. Pembagian dimulai besok pagi.", status: "pending" }
    ]
  };
}

function loadData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return seedData();
    const data = JSON.parse(saved);
    if (!data || !Array.isArray(data.users) || !Array.isArray(data.tasks) || !Array.isArray(data.reports)) {
      throw new Error("Format data lokal tidak valid.");
    }
    return data;
  } catch (error) {
    console.error("Gagal membaca data aplikasi:", error);
    return seedData();
  }
}

let data = loadData();
let currentUser = null;
let currentPage = "dashboard";
let taskFilter = "all";
let searchTerm = "";

function saveData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error("Gagal menyimpan data aplikasi:", error);
    notify("Data tidak dapat disimpan di browser ini.");
  }
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function formatDate(value) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" }).format(new Date(`${value}T00:00:00`));
}

function notify(message) {
  toastElement.textContent = message;
  toastElement.classList.add("show");
  clearTimeout(notify.timeout);
  notify.timeout = setTimeout(() => toastElement.classList.remove("show"), 2600);
}

function initials(name) {
  return String(name || "").split(/\s+/).slice(0, 2).map((part) => part[0] || "").join("").toUpperCase();
}

function getUser(id) {
  return data.users.find((user) => user.id === id);
}

function getTask(id) {
  return data.tasks.find((task) => task.id === id);
}

const statusNames = { pending: "Menunggu", inprogress: "Berlangsung", done: "Selesai", approved: "Disetujui", rejected: "Ditolak" };
const statusBadge = (status) => `<span class="badge ${escapeHtml(status)}">${escapeHtml(statusNames[status] || status)}</span>`;
const navItems = {
  coordinator: [
    { id: "dashboard", icon: "⌂", name: "Dashboard" },
    { id: "volunteers", icon: "♧", name: "Data Relawan" },
    { id: "assignments", icon: "▣", name: "Penugasan" },
    { id: "reports", icon: "▤", name: "Verifikasi Laporan" }
  ],
  volunteer: [
    { id: "dashboard", icon: "⌂", name: "Dashboard" },
    { id: "mytasks", icon: "▣", name: "Tugas Saya" },
    { id: "history", icon: "◷", name: "Riwayat Laporan" }
  ]
};

function renderLogin() {
  app.innerHTML = `
    <section class="login-screen">
      <div class="login-visual">
        <div class="brand"><span class="brand-mark">✳</span><span>AksiRelawan</span></div>
        <div class="login-copy">
          <div class="eyebrow">Bersama untuk sesama</div>
          <h1>Setiap aksi kecil, membawa perubahan besar.</h1>
          <p>Kelola penugasan relawan, pantau kegiatan lapangan, dan laporkan bantuan secara mudah dalam satu tempat.</p>
        </div>
        <div class="login-footer">© ${today.getFullYear()} Aplikasi Tugas Relawan · Melayani dengan hati</div>
      </div>
      <div class="login-panel">
        <form class="login-form" id="login-form">
          <div class="eyebrow" style="color:var(--green)">SELAMAT DATANG</div>
          <h2>Masuk ke akun Anda</h2>
          <p>Gunakan akun koordinator atau relawan untuk melanjutkan.</p>
          <div class="form-field"><label for="login-email">Alamat email</label><input id="login-email" type="email" placeholder="nama@email.com" autocomplete="username" required></div>
          <div class="form-field"><label for="login-password">Kata sandi</label><input id="login-password" type="password" placeholder="Masukkan kata sandi" autocomplete="current-password" required></div>
          <button class="btn btn-primary btn-block" type="submit">Masuk <span>→</span></button>
          <div class="demo-box">
            <strong>Akun demo untuk mencoba</strong>
            Koordinator: koordinator@relawan.id / admin123<br>
            Relawan: relawan@relawan.id / relawan123
            <div class="demo-actions">
              <button type="button" data-demo="coordinator">Masuk sebagai koordinator</button>
              <button type="button" data-demo="volunteer">Masuk sebagai relawan</button>
            </div>
          </div>
        </form>
      </div>
    </section>`;
  document.getElementById("login-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const email = document.getElementById("login-email").value.trim().toLowerCase();
    const password = document.getElementById("login-password").value;
    const user = data.users.find((item) => item.email.toLowerCase() === email && item.password === password);
    if (!user) return notify("Email atau kata sandi tidak sesuai.");
    login(user);
  });
  app.querySelectorAll("[data-demo]").forEach((button) => button.addEventListener("click", () => {
    const role = button.dataset.demo;
    const user = data.users.find((item) => item.role === role);
    if (user) login(user);
  }));
}

function login(user) {
  currentUser = user;
  currentPage = "dashboard";
  renderApp();
}

function logout() {
  currentUser = null;
  renderLogin();
}

function renderApp() {
  if (!currentUser) return renderLogin();
  const isCoordinator = currentUser.role === "coordinator";
  const nav = navItems[currentUser.role];
  app.innerHTML = `
    <div class="shell">
      <aside class="sidebar" id="sidebar">
        <div class="brand"><span class="brand-mark">✳</span><span>AksiRelawan</span></div>
        <div class="nav-label">Menu utama</div>
        <nav class="nav-list">${nav.map((item) => `<button class="nav-item ${currentPage === item.id ? "active" : ""}" data-page="${item.id}"><span class="nav-icon">${item.icon}</span>${item.name}</button>`).join("")}</nav>
        <div class="sidebar-bottom">
          <div class="nav-label">Akun</div>
          <div class="profile-mini"><span class="avatar">${escapeHtml(initials(currentUser.name))}</span><div><strong>${escapeHtml(currentUser.name)}</strong><small>${isCoordinator ? "Koordinator" : "Relawan"}</small></div></div>
          <button class="nav-item logout" id="logout"><span class="nav-icon">↪</span>Keluar</button>
        </div>
      </aside>
      <div class="mobile-overlay" id="mobile-overlay"></div>
      <section class="main-area">
        <header class="topbar"><div style="display:flex;align-items:center;gap:12px"><button class="mobile-menu" id="mobile-menu" aria-label="Buka menu">☰</button><span class="breadcrumb">AksiRelawan&nbsp; / &nbsp;${escapeHtml(nav.find((item) => item.id === currentPage)?.name || "Dashboard")}</span></div><div class="topbar-right"><span class="today">${new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long" }).format(today)}</span><span class="avatar">${escapeHtml(initials(currentUser.name))}</span></div></header>
        <main class="content" id="page-content"></main>
      </section>
    </div>
    <div id="modal-root"></div>`;
  app.querySelectorAll("[data-page]").forEach((button) => button.addEventListener("click", () => {
    currentPage = button.dataset.page;
    renderApp();
  }));
  document.getElementById("logout").addEventListener("click", logout);
  document.getElementById("mobile-menu").addEventListener("click", () => {
    document.getElementById("sidebar").classList.add("open");
    document.getElementById("mobile-overlay").classList.add("show");
  });
  document.getElementById("mobile-overlay").addEventListener("click", closeMobileMenu);
  renderPage();
}

function closeMobileMenu() {
  document.getElementById("sidebar")?.classList.remove("open");
  document.getElementById("mobile-overlay")?.classList.remove("show");
}

function heading(title, description, action = "") {
  return `<div class="page-heading"><div><h1>${title}</h1><p>${description}</p></div>${action}</div>`;
}

function statCard(label, value, icon, caption) {
  return `<article class="stat-card"><div class="stat-top"><span>${label}</span><span class="stat-icon">${icon}</span></div><div class="stat-number">${value}</div><div class="stat-caption">${caption}</div></article>`;
}

function taskRow(task, showVolunteer = true) {
  const volunteer = getUser(task.volunteerId);
  return `<div class="task-row"><span class="task-dot ${escapeHtml(task.status)}"></span><div class="task-info"><strong>${escapeHtml(task.title)}</strong><small>${escapeHtml(task.location)} · ${formatDate(task.date)}</small></div>${showVolunteer ? `<span class="task-assignee">${escapeHtml(volunteer?.name || "Belum ditugaskan")}</span>` : ""}${statusBadge(task.status)}</div>`;
}

function renderPage() {
  const content = document.getElementById("page-content");
  if (currentUser.role === "coordinator") {
    if (currentPage === "volunteers") return renderVolunteers(content);
    if (currentPage === "assignments") return renderAssignments(content);
    if (currentPage === "reports") return renderReports(content);
    return renderCoordinatorDashboard(content);
  }
  if (currentPage === "mytasks") return renderMyTasks(content);
  if (currentPage === "history") return renderVolunteerHistory(content);
  renderVolunteerDashboard(content);
}

function renderCoordinatorDashboard(content) {
  const pendingReports = data.reports.filter((report) => report.status === "pending").length;
  content.innerHTML = `${heading("Dashboard", `Selamat datang kembali, ${escapeHtml(currentUser.name)}. Berikut ringkasan aktivitas relawan.`)}
    <section class="stats-grid">
      ${statCard("Total Relawan", data.users.filter((user) => user.role === "volunteer").length, "♧", "Relawan terdaftar")}
      ${statCard("Total Penugasan", data.tasks.length, "▣", "Seluruh tugas lapangan")}
      ${statCard("Tugas Berlangsung", data.tasks.filter((task) => task.status === "inprogress").length, "◷", "Sedang dikerjakan")}
      ${statCard("Laporan Menunggu", pendingReports, "▤", "Perlu ditinjau")}
    </section>
    <section class="dashboard-grid">
      <article class="panel"><div class="panel-heading"><div><h2>Penugasan terbaru</h2><p>Pantau status kegiatan lapangan</p></div><button class="text-button" data-go="assignments">Lihat semua →</button></div><div class="task-list">${data.tasks.length ? data.tasks.slice().sort((a,b) => b.date.localeCompare(a.date)).slice(0, 4).map((task) => taskRow(task)).join("") : '<div class="empty-state">Belum ada penugasan.</div>'}</div></article>
      <article class="panel"><div class="panel-heading"><div><h2>Perlu perhatian</h2><p>Aktivitas yang membutuhkan tindak lanjut</p></div></div><div class="activity">
        <div class="activity-item"><span class="activity-icon">▤</span><div><p><strong>${pendingReports}</strong> laporan menunggu verifikasi</p><small>Tinjau laporan dari relawan</small></div></div>
        <div class="activity-item"><span class="activity-icon">▣</span><div><p><strong>${data.tasks.filter((task) => task.status === "pending").length}</strong> tugas belum dimulai</p><small>Pastikan relawan mengetahui tugasnya</small></div></div>
        <div class="activity-item"><span class="activity-icon">♧</span><div><p><strong>${data.users.filter((user) => user.role === "volunteer").length}</strong> relawan aktif terdaftar</p><small>Terima kasih atas kontribusi mereka</small></div></div>
      </div></article>
    </section>`;
  content.querySelector("[data-go]").addEventListener("click", () => { currentPage = "assignments"; renderApp(); });
}

function renderVolunteers(content) {
  const volunteers = data.users.filter((user) => user.role === "volunteer").filter((user) => `${user.name} ${user.email} ${user.phone}`.toLowerCase().includes(searchTerm.toLowerCase()));
  content.innerHTML = `${heading("Data Relawan", "Kelola informasi relawan yang terdaftar.", '<button class="btn btn-primary" id="add-volunteer">＋ Tambah relawan</button>')}
    <section class="table-panel"><div class="table-toolbar"><input id="table-search" type="search" placeholder="Cari nama, email, atau nomor..." value="${escapeHtml(searchTerm)}"><span style="font-size:12px;color:var(--muted)">${volunteers.length} relawan</span></div>
      <div class="table-scroll"><table><thead><tr><th>Relawan</th><th>Email</th><th>Nomor telepon</th><th>Penugasan aktif</th><th>Aksi</th></tr></thead><tbody>${volunteers.length ? volunteers.map((user) => `<tr><td><strong>${escapeHtml(user.name)}</strong></td><td>${escapeHtml(user.email)}</td><td>${escapeHtml(user.phone || "-")}</td><td>${data.tasks.filter((task) => task.volunteerId === user.id && task.status !== "done").length} tugas</td><td><button class="small-btn" data-edit-user="${escapeHtml(user.id)}">Ubah</button> ${user.id !== currentUser.id ? `<button class="small-btn reject" data-delete-user="${escapeHtml(user.id)}">Hapus</button>` : ""}</td></tr>`).join("") : '<tr><td colspan="5"><div class="empty-state">Belum ada relawan yang cocok.</div></td></tr>'}</tbody></table></div></section>`;
  document.getElementById("add-volunteer").addEventListener("click", () => openVolunteerForm());
  document.getElementById("table-search").addEventListener("input", (event) => {
    searchTerm = event.target.value;
    const position = event.target.selectionStart;
    renderVolunteers(document.getElementById("page-content"));
    const input = document.getElementById("table-search");
    input.focus();
    input.setSelectionRange(position, position);
  });
  content.querySelectorAll("[data-edit-user]").forEach((button) => button.addEventListener("click", () => openVolunteerForm(getUser(button.dataset.editUser))));
  content.querySelectorAll("[data-delete-user]").forEach((button) => button.addEventListener("click", () => deleteVolunteer(button.dataset.deleteUser)));
}

function renderAssignments(content) {
  const tasks = data.tasks.filter((task) => `${task.title} ${task.location} ${getUser(task.volunteerId)?.name || ""}`.toLowerCase().includes(searchTerm.toLowerCase()));
  content.innerHTML = `${heading("Penugasan", "Buat dan pantau tugas lapangan untuk relawan.", '<button class="btn btn-primary" id="add-task">＋ Buat penugasan</button>')}
    <section class="table-panel"><div class="table-toolbar"><input id="table-search" type="search" placeholder="Cari tugas, lokasi, relawan..." value="${escapeHtml(searchTerm)}"><span style="font-size:12px;color:var(--muted)">${tasks.length} penugasan</span></div>
      <div class="table-scroll"><table><thead><tr><th>Nama tugas</th><th>Lokasi</th><th>Tanggal</th><th>Relawan</th><th>Status</th><th>Aksi</th></tr></thead><tbody>${tasks.length ? tasks.slice().sort((a,b) => b.date.localeCompare(a.date)).map((task) => `<tr><td><strong>${escapeHtml(task.title)}</strong></td><td>${escapeHtml(task.location)}</td><td>${formatDate(task.date)}</td><td>${escapeHtml(getUser(task.volunteerId)?.name || "Belum ditugaskan")}</td><td>${statusBadge(task.status)}</td><td><div class="table-actions"><button class="small-btn" data-edit-task="${escapeHtml(task.id)}">Ubah</button><button class="small-btn reject" data-delete-task="${escapeHtml(task.id)}">Hapus</button></div></td></tr>`).join("") : '<tr><td colspan="6"><div class="empty-state">Belum ada penugasan yang cocok.</div></td></tr>'}</tbody></table></div></section>`;
  document.getElementById("add-task").addEventListener("click", () => openTaskForm());
  document.getElementById("table-search").addEventListener("input", (event) => {
    searchTerm = event.target.value;
    const position = event.target.selectionStart;
    renderAssignments(document.getElementById("page-content"));
    const input = document.getElementById("table-search");
    input.focus();
    input.setSelectionRange(position, position);
  });
  content.querySelectorAll("[data-edit-task]").forEach((button) => button.addEventListener("click", () => openTaskForm(getTask(button.dataset.editTask))));
  content.querySelectorAll("[data-delete-task]").forEach((button) => button.addEventListener("click", () => deleteTask(button.dataset.deleteTask)));
}

function renderReports(content) {
  const reports = data.reports.slice().sort((a,b) => b.date.localeCompare(a.date));
  content.innerHTML = `${heading("Verifikasi Laporan", "Tinjau laporan kegiatan dan bantuan dari relawan.")}
    <div class="tabs">${["all", "pending", "approved", "rejected"].map((filter) => `<button class="tab ${taskFilter === filter ? "active" : ""}" data-report-filter="${filter}">${filter === "all" ? "Semua" : statusNames[filter]}${filter === "pending" ? ` (${reports.filter((report) => report.status === "pending").length})` : ""}</button>`).join("")}</div>
    <section class="report-list">${reports.filter((report) => taskFilter === "all" || report.status === taskFilter).map((report) => {
      const task = getTask(report.taskId);
      return `<article class="report-card"><div class="report-card-header"><div><h3>${escapeHtml(task?.title || "Penugasan")}</h3><div class="report-meta"><span>♧ ${escapeHtml(getUser(report.volunteerId)?.name || "Relawan")}</span><span>◷ ${formatDate(report.date)}</span></div></div>${statusBadge(report.status)}</div><p>${escapeHtml(report.notes)}</p><div class="report-meta"><span>📦 Bantuan: ${escapeHtml(report.aid)}</span><span>◎ Penerima manfaat: ${Number(report.beneficiaries) || 0}</span></div>${report.status === "pending" ? `<div class="report-actions"><button class="btn btn-primary" data-review="${escapeHtml(report.id)}" data-status="approved">Setujui laporan</button><button class="btn btn-light" data-review="${escapeHtml(report.id)}" data-status="rejected">Tolak</button></div>` : ""}</article>`;
    }).join("") || '<div class="empty-state">Belum ada laporan pada kategori ini.</div>'}</section>`;
  content.querySelectorAll("[data-report-filter]").forEach((button) => button.addEventListener("click", () => {
    taskFilter = button.dataset.reportFilter;
    renderReports(document.getElementById("page-content"));
  }));
  content.querySelectorAll("[data-review]").forEach((button) => button.addEventListener("click", () => reviewReport(button.dataset.review, button.dataset.status)));
}

function renderVolunteerDashboard(content) {
  const myTasks = data.tasks.filter((task) => task.volunteerId === currentUser.id);
  const myReports = data.reports.filter((report) => report.volunteerId === currentUser.id);
  content.innerHTML = `${heading(`Halo, ${escapeHtml(currentUser.name.split(" ")[0])} 👋`, "Semangat berbuat baik hari ini. Berikut ringkasan kegiatan Anda.")}
    <section class="stats-grid">
      ${statCard("Total Tugas", myTasks.length, "▣", "Tugas yang diberikan kepada Anda")}
      ${statCard("Berlangsung", myTasks.filter((task) => task.status === "inprogress").length, "◷", "Sedang Anda kerjakan")}
      ${statCard("Tugas Selesai", myTasks.filter((task) => task.status === "done").length, "✓", "Kontribusi Anda")}
      ${statCard("Laporan Saya", myReports.length, "▤", "Laporan kegiatan terkirim")}
    </section>
    <article class="panel"><div class="panel-heading"><div><h2>Tugas terbaru</h2><p>Jadwal dan status penugasan lapangan Anda</p></div><button class="text-button" id="view-my-tasks">Lihat semua →</button></div><div class="task-list">${myTasks.length ? myTasks.slice().sort((a,b) => a.date.localeCompare(b.date)).slice(0, 4).map((task) => taskRow(task, false)).join("") : '<div class="empty-state">Belum ada tugas untuk Anda.</div>'}</div></article>
    <div style="margin-top:18px" class="panel"><div class="panel-heading"><div><h2>Pengingat</h2><p>Jangan lupa memperbarui progres dan mengirim laporan setelah bertugas.</p></div><span class="stat-icon">✦</span></div></div>`;
  document.getElementById("view-my-tasks").addEventListener("click", () => { currentPage = "mytasks"; renderApp(); });
}

function renderMyTasks(content) {
  const tasks = data.tasks.filter((task) => task.volunteerId === currentUser.id).filter((task) => taskFilter === "all" || task.status === taskFilter).sort((a,b) => a.date.localeCompare(b.date));
  content.innerHTML = `${heading("Tugas Saya", "Lihat detail dan perbarui status tugas lapangan Anda.")}
    <div class="tabs">${["all", "pending", "inprogress", "done"].map((filter) => `<button class="tab ${taskFilter === filter ? "active" : ""}" data-task-filter="${filter}">${filter === "all" ? "Semua tugas" : statusNames[filter]}</button>`).join("")}</div>
    <section class="task-cards">${tasks.map((task) => `<article class="task-card"><div class="task-card-top"><span class="eyebrow" style="color:#8a958c">ID ${escapeHtml(task.id)}</span>${statusBadge(task.status)}</div><h3>${escapeHtml(task.title)}</h3><p>${escapeHtml(task.description || "Tidak ada deskripsi tambahan.")}</p><div class="task-meta"><span>⌖ ${escapeHtml(task.location)}</span><span>◷ ${formatDate(task.date)}</span></div><div class="task-card-actions">${task.status === "pending" ? `<button class="btn btn-light" data-task-status="${escapeHtml(task.id)}" data-status="inprogress">Mulai tugas</button>` : ""}${task.status === "inprogress" ? `<button class="btn btn-primary" data-task-status="${escapeHtml(task.id)}" data-status="done">Tandai selesai</button>` : ""}${task.status === "done" ? `<button class="btn btn-light" data-report-task="${escapeHtml(task.id)}">＋ Buat laporan</button>` : ""}${task.status !== "done" ? `<button class="btn btn-light" data-report-task="${escapeHtml(task.id)}">＋ Lapor bantuan</button>` : ""}</div></article>`).join("") || '<div class="empty-state" style="grid-column:1/-1">Tidak ada tugas pada kategori ini.</div>'}</section>`;
  content.querySelectorAll("[data-task-filter]").forEach((button) => button.addEventListener("click", () => {
    taskFilter = button.dataset.taskFilter;
    renderMyTasks(document.getElementById("page-content"));
  }));
  content.querySelectorAll("[data-task-status]").forEach((button) => button.addEventListener("click", () => updateTaskStatus(button.dataset.taskStatus, button.dataset.status)));
  content.querySelectorAll("[data-report-task]").forEach((button) => button.addEventListener("click", () => openReportForm(button.dataset.reportTask)));
}

function renderVolunteerHistory(content) {
  const reports = data.reports.filter((report) => report.volunteerId === currentUser.id).sort((a,b) => b.date.localeCompare(a.date));
  content.innerHTML = `${heading("Riwayat Laporan", "Pantau laporan kegiatan dan status verifikasinya.")}
    <section class="report-list">${reports.map((report) => `<article class="report-card"><div class="report-card-header"><div><h3>${escapeHtml(getTask(report.taskId)?.title || "Penugasan")}</h3><div class="report-meta"><span>◷ ${formatDate(report.date)}</span><span>◎ ${Number(report.beneficiaries) || 0} penerima manfaat</span></div></div>${statusBadge(report.status)}</div><p>${escapeHtml(report.notes)}</p><div class="report-meta"><span>📦 Bantuan: ${escapeHtml(report.aid)}</span></div>${report.status === "rejected" ? '<p style="color:var(--red)">Laporan ditolak. Silakan hubungi koordinator untuk informasi lebih lanjut.</p>' : ""}</article>`).join("") || '<div class="empty-state">Anda belum mengirim laporan.</div>'}</section>`;
}

function modal(title, description, body, onSubmit) {
  const root = document.getElementById("modal-root");
  root.innerHTML = `<div class="overlay" id="modal-overlay"><section class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><header class="modal-header"><div><h2 id="modal-title">${title}</h2><p>${description}</p></div><button class="close-modal" id="close-modal" aria-label="Tutup">×</button></header>${body}</section></div>`;
  const close = () => { root.innerHTML = ""; };
  document.getElementById("close-modal").addEventListener("click", close);
  document.getElementById("modal-overlay").addEventListener("click", (event) => { if (event.target.id === "modal-overlay") close(); });
  const form = root.querySelector("form");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (onSubmit(new FormData(form))) close();
  });
  root.querySelector("[data-cancel]").addEventListener("click", close);
}

function openVolunteerForm(user = null) {
  const editing = Boolean(user);
  modal(editing ? "Ubah data relawan" : "Tambah relawan", "Lengkapi informasi relawan di bawah ini.", `
    <form class="modal-form"><div class="form-grid">
      <div class="form-field full-width"><label>Nama lengkap</label><input name="name" required value="${escapeHtml(user?.name || "")}" placeholder="Nama relawan"></div>
      <div class="form-field full-width"><label>Alamat email</label><input name="email" type="email" required value="${escapeHtml(user?.email || "")}" placeholder="nama@email.com"></div>
      <div class="form-field"><label>Nomor telepon</label><input name="phone" required value="${escapeHtml(user?.phone || "")}" placeholder="08xxxxxxxxxx"></div>
      <div class="form-field"><label>${editing ? "Kata sandi baru (opsional)" : "Kata sandi"}</label><input name="password" type="password" ${editing ? "" : "required"} minlength="6" placeholder="${editing ? "Biarkan kosong jika tidak diubah" : "Minimal 6 karakter"}"></div>
    </div><div class="modal-footer"><button type="button" class="btn btn-light" data-cancel>Batal</button><button class="btn btn-primary" type="submit">${editing ? "Simpan perubahan" : "Tambah relawan"}</button></div></form>`, (formData) => {
    const name = String(formData.get("name")).trim();
    const email = String(formData.get("email")).trim().toLowerCase();
    if (data.users.some((item) => item.email.toLowerCase() === email && item.id !== user?.id)) return notify("Email tersebut sudah terdaftar.");
    if (editing) {
      user.name = name;
      user.email = email;
      user.phone = String(formData.get("phone")).trim();
      if (formData.get("password")) user.password = String(formData.get("password"));
    } else {
      data.users.push({ id: `vol-${Date.now()}`, name, email, phone: String(formData.get("phone")).trim(), password: String(formData.get("password")), role: "volunteer" });
    }
    saveData();
    renderApp();
    notify(editing ? "Data relawan diperbarui." : "Relawan berhasil ditambahkan.");
    return true;
  });
}

function openTaskForm(task = null) {
  const editing = Boolean(task);
  const volunteers = data.users.filter((user) => user.role === "volunteer");
  modal(editing ? "Ubah penugasan" : "Buat penugasan", "Atur detail kegiatan dan relawan yang bertugas.", `
    <form class="modal-form"><div class="form-grid">
      <div class="form-field full-width"><label>Nama tugas</label><input name="title" required value="${escapeHtml(task?.title || "")}" placeholder="Contoh: Distribusi bantuan"></div>
      <div class="form-field full-width"><label>Lokasi kegiatan</label><input name="location" required value="${escapeHtml(task?.location || "")}" placeholder="Alamat atau nama wilayah"></div>
      <div class="form-field"><label>Tanggal pelaksanaan</label><input name="date" type="date" required value="${escapeHtml(task?.date || offsetDate(1))}"></div>
      <div class="form-field"><label>Relawan bertugas</label><select name="volunteerId" required><option value="">Pilih relawan</option>${volunteers.map((user) => `<option value="${escapeHtml(user.id)}" ${task?.volunteerId === user.id ? "selected" : ""}>${escapeHtml(user.name)}</option>`).join("")}</select></div>
      <div class="form-field full-width"><label>Deskripsi tugas</label><textarea name="description" placeholder="Jelaskan kegiatan yang perlu dilakukan">${escapeHtml(task?.description || "")}</textarea></div>
    </div><div class="modal-footer"><button type="button" class="btn btn-light" data-cancel>Batal</button><button class="btn btn-primary" type="submit">${editing ? "Simpan perubahan" : "Buat penugasan"}</button></div></form>`, (formData) => {
    const values = {
      title: String(formData.get("title")).trim(),
      location: String(formData.get("location")).trim(),
      date: String(formData.get("date")),
      volunteerId: String(formData.get("volunteerId")),
      description: String(formData.get("description")).trim()
    };
    if (editing) Object.assign(task, values);
    else data.tasks.push({ id: `TGS-${Date.now().toString().slice(-6)}`, ...values, status: "pending" });
    saveData();
    renderApp();
    notify(editing ? "Penugasan diperbarui." : "Penugasan berhasil dibuat.");
    return true;
  });
}

function openReportForm(taskId) {
  const task = getTask(taskId);
  if (!task || task.volunteerId !== currentUser.id) return notify("Tugas ini tidak tersedia untuk akun Anda.");
  modal("Buat laporan kegiatan", task.title, `
    <form class="modal-form"><div class="form-grid">
      <div class="form-field"><label>Tanggal laporan</label><input name="date" type="date" required value="${isoDate(new Date())}"></div>
      <div class="form-field"><label>Jumlah penerima manfaat</label><input name="beneficiaries" type="number" min="0" value="0" required></div>
      <div class="form-field full-width"><label>Bantuan yang disalurkan / kegiatan</label><input name="aid" required placeholder="Contoh: 20 paket sembako"></div>
      <div class="form-field full-width"><label>Catatan kegiatan</label><textarea name="notes" required placeholder="Ceritakan hasil dan kondisi kegiatan di lapangan"></textarea></div>
    </div><div class="modal-footer"><button type="button" class="btn btn-light" data-cancel>Batal</button><button class="btn btn-primary" type="submit">Kirim laporan</button></div></form>`, (formData) => {
    data.reports.push({
      id: `LPR-${Date.now().toString().slice(-6)}`,
      taskId,
      volunteerId: currentUser.id,
      date: String(formData.get("date")),
      beneficiaries: Math.max(0, Number(formData.get("beneficiaries")) || 0),
      aid: String(formData.get("aid")).trim(),
      notes: String(formData.get("notes")).trim(),
      status: "pending"
    });
    saveData();
    renderApp();
    notify("Laporan terkirim dan menunggu verifikasi.");
    return true;
  });
}

function updateTaskStatus(taskId, status) {
  const task = getTask(taskId);
  if (!task || task.volunteerId !== currentUser.id || !["inprogress", "done"].includes(status)) return notify("Status tugas tidak dapat diperbarui.");
  task.status = status;
  saveData();
  renderApp();
  notify(`Status tugas diperbarui menjadi ${statusNames[status].toLowerCase()}.`);
}

function reviewReport(reportId, status) {
  const report = data.reports.find((item) => item.id === reportId);
  if (!report || report.status !== "pending" || !["approved", "rejected"].includes(status)) return;
  report.status = status;
  saveData();
  renderApp();
  notify(status === "approved" ? "Laporan disetujui." : "Laporan ditolak.");
}

function deleteVolunteer(userId) {
  const user = getUser(userId);
  if (!user || user.role !== "volunteer") return;
  if (data.tasks.some((task) => task.volunteerId === userId)) return notify("Relawan masih memiliki penugasan. Ubah penugasannya sebelum menghapus.");
  data.users = data.users.filter((item) => item.id !== userId);
  saveData();
  renderApp();
  notify("Relawan berhasil dihapus.");
}

function deleteTask(taskId) {
  if (data.reports.some((report) => report.taskId === taskId)) return notify("Penugasan memiliki laporan dan tidak dapat dihapus.");
  data.tasks = data.tasks.filter((task) => task.id !== taskId);
  saveData();
  renderApp();
  notify("Penugasan berhasil dihapus.");
}

renderLogin();

const loginModal = document.getElementById("loginModal");
const loginForm = document.getElementById("loginForm");
const usernameField = document.getElementById("username");
const passwordField = document.getElementById("password");
const currentRoleLabel = document.getElementById("currentRoleLabel");
const logoutButton = document.getElementById("logoutButton");
const dataForm = document.getElementById("dataForm");
const unitPelaksanaField = document.getElementById("unitPelaksana");
const tanggalField = document.getElementById("tanggal");
const sfcField = document.getElementById("sfc");
const kwhField = document.getElementById("kwh");
const eforField = document.getElementById("efor");
const catatanField = document.getElementById("catatan");
const dataList = document.getElementById("dataList");
const submitButton = document.getElementById("submitButton");
const cancelEditButton = document.getElementById("cancelEditButton");
const roleHint = document.getElementById("roleHint");
const filterUnitSelect = document.getElementById("filterUnit");
const exportCsvButton = document.getElementById("exportCsvButton");
const dataDisplayInfo = document.getElementById("dataDisplayInfo");
const dataLoadSentinel = document.getElementById("dataLoadSentinel");

let currentRole = null;
let editIndex = null;
let visibleRecordCount = 2;
const recordsPerLoad = 2;
const storageKey = "dashboardMesinSewaData";
const userAccounts = {
  operator: {
    password: "operator123",
    role: "operator",
  },
  superadmin: {
    password: "admin123",
    role: "superadmin",
  },
};

const initialRecords = [
  {
    tanggal: new Date().toISOString().slice(0, 10),
    unitPelaksana: "Unit Pelaksana Kalimantan 1",
    sfc: "1.18",
    kwh: "4800",
    efor: "8.4",
    catatan: "Operasional normal",
  },
];

function getRecords() {
  const saved = localStorage.getItem(storageKey);
  if (!saved) {
    localStorage.setItem(storageKey, JSON.stringify(initialRecords));
    return [...initialRecords];
  }
  try {
    return JSON.parse(saved) || [];
  } catch {
    return [];
  }
}

function saveRecords(records) {
  localStorage.setItem(storageKey, JSON.stringify(records));
}

function getFilteredRecordEntries() {
  const filterValue = filterUnitSelect.value;
  return getRecords()
    .map((record, index) => ({ record, index }))
    .filter((entry) => !filterValue || entry.record.unitPelaksana === filterValue);
}

function renderSummary(records) {
  const count = records.length;
  const totalKwh = records.reduce((sum, record) => sum + Number(record.kwh || 0), 0);
  const avgSfc = count ? records.reduce((sum, record) => sum + Number(record.sfc || 0), 0) / count : 0;
  const avgEfor = count ? records.reduce((sum, record) => sum + Number(record.efor || 0), 0) / count : 0;

  document.getElementById("summaryCount").textContent = count.toString();
  document.getElementById("summaryKwh").textContent = totalKwh.toString();
  document.getElementById("summarySfc").textContent = avgSfc.toFixed(2);
  document.getElementById("summaryEfor").textContent = `${avgEfor.toFixed(1)}%`;
}

function renderRecords({ resetVisible = false } = {}) {
  if (resetVisible) {
    visibleRecordCount = recordsPerLoad;
  }

  const entries = getFilteredRecordEntries();
  dataList.innerHTML = "";

  if (entries.length === 0) {
    const emptyRow = document.createElement("tr");
    emptyRow.innerHTML = `<td colspan="7">Belum ada data. Silakan tambahkan data operasional.</td>`;
    dataList.appendChild(emptyRow);
    dataDisplayInfo.textContent = "";
    dataLoadSentinel.classList.add("hidden");
    renderSummary([]);
    return;
  }

  entries.slice(0, visibleRecordCount).forEach(({ record, index }) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${record.tanggal}</td>
      <td>${record.unitPelaksana}</td>
      <td>${record.sfc}</td>
      <td>${record.kwh}</td>
      <td>${record.efor}</td>
      <td>${record.catatan || "-"}</td>
      <td>
        <div class="actions">
          ${currentRole === "superadmin" ? `<button class="edit" data-index="${index}">Edit</button><button class="delete" data-index="${index}">Hapus</button>` : currentRole === "operator" ? `<span class="disabled">Hanya tambah</span>` : `<span class="disabled">Login terlebih dahulu</span>`}
        </div>
      </td>
    `;

    dataList.appendChild(row);
  });

  renderSummary(entries.map((entry) => entry.record));
  const displayedCount = Math.min(visibleRecordCount, entries.length);
  dataDisplayInfo.textContent = `Menampilkan ${displayedCount} dari ${entries.length} data.`;
  dataLoadSentinel.classList.toggle("hidden", displayedCount >= entries.length);
}

function loadMoreRecords() {
  const totalRecords = getFilteredRecordEntries().length;
  if (visibleRecordCount >= totalRecords) return;

  visibleRecordCount += recordsPerLoad;
  renderRecords();
}

function updateRoleUI() {
  currentRoleLabel.textContent = currentRole ? currentRole : "Belum login";
  logoutButton.classList.toggle("hidden", !currentRole);
  loginModal.classList.toggle("open", !currentRole);
  if (currentRole === "operator") {
    roleHint.textContent = "Operator hanya dapat menambahkan data.";
    submitButton.textContent = "Tambah data";
  } else if (currentRole === "superadmin") {
    roleHint.textContent = "Super Admin dapat menambahkan, mengedit, dan menghapus data.";
    submitButton.textContent = editIndex !== null ? "Simpan perubahan" : "Tambah data";
  } else {
    roleHint.textContent = "Silakan login terlebih dahulu untuk menggunakan dashboard.";
  }
  renderRecords({ resetVisible: true });
}

function handleLogin(event) {
  event.preventDefault();
  const username = usernameField.value.trim().toLowerCase();
  const password = passwordField.value.trim();
  const account = userAccounts[username];

  if (!account || account.password !== password) {
    alert("Username atau password salah. Gunakan operator/operator123 atau superadmin/admin123.");
    return;
  }

  currentRole = account.role;
  usernameField.value = "";
  passwordField.value = "";
  editIndex = null;
  resetForm();
  updateRoleUI();
}

function handleLogout() {
  currentRole = null;
  editIndex = null;
  resetForm();
  updateRoleUI();
}

function exportCsv() {
  const records = getFilteredRecordEntries().map((entry) => entry.record);
  if (records.length === 0) {
    alert("Tidak ada data untuk diekspor.");
    return;
  }
  const header = ["Tanggal", "Unit Pelaksana", "SFC", "KWh", "eFOR", "Catatan"];
  const rows = records.map((record) => [record.tanggal, record.unitPelaksana, record.sfc, record.kwh, record.efor, record.catatan || "-"]);
  const csvContent = [header, ...rows].map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",")).join("\r\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", `data-operasional-${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function handleFilterChange() {
  renderRecords({ resetVisible: true });
}

function resetForm() {
  dataForm.reset();
  cancelEditButton.classList.add("hidden");
  editIndex = null;
  submitButton.textContent = "Tambah data";
}

function handleSubmit(event) {
  event.preventDefault();
  if (!currentRole) {
    alert("Silakan login terlebih dahulu untuk menambahkan data.");
    return;
  }
  const record = {
    tanggal: tanggalField.value,
    unitPelaksana: unitPelaksanaField.value,
    sfc: parseFloat(sfcField.value).toFixed(2),
    kwh: parseInt(kwhField.value, 10).toString(),
    efor: parseFloat(eforField.value).toFixed(1),
    catatan: catatanField.value.trim(),
  };

  if (!record.tanggal || !record.unitPelaksana) {
    alert("Lengkapi semua data wajib terlebih dahulu.");
    return;
  }

  const records = getRecords();
  if (editIndex !== null) {
    if (currentRole !== "superadmin") {
      alert("Hanya Super Admin yang dapat mengedit data.");
      return;
    }
    records[editIndex] = record;
    saveRecords(records);
    resetForm();
    renderRecords({ resetVisible: true });
    return;
  }

  records.unshift(record);
  saveRecords(records);
  resetForm();
  renderRecords({ resetVisible: true });
}

function handleTableClick(event) {
  const index = event.target.dataset.index;
  if (!index) return;

  const records = getRecords();
  const recordIndex = Number(index);

  if (event.target.classList.contains("edit")) {
    if (currentRole !== "superadmin") return;
    const record = records[recordIndex];
    unitPelaksanaField.value = record.unitPelaksana;
    tanggalField.value = record.tanggal;
    sfcField.value = record.sfc;
    kwhField.value = record.kwh;
    eforField.value = record.efor;
    catatanField.value = record.catatan;
    editIndex = recordIndex;
    submitButton.textContent = "Simpan perubahan";
    cancelEditButton.classList.remove("hidden");
  }

  if (event.target.classList.contains("delete")) {
    if (currentRole !== "superadmin") return;
    const confirmed = confirm("Hapus data ini?");
    if (!confirmed) return;
    records.splice(recordIndex, 1);
    saveRecords(records);
    resetForm();
    renderRecords({ resetVisible: true });
  }
}

loginForm.addEventListener("submit", handleLogin);
logoutButton.addEventListener("click", handleLogout);
filterUnitSelect.addEventListener("change", handleFilterChange);
exportCsvButton.addEventListener("click", exportCsv);
dataForm.addEventListener("submit", handleSubmit);
cancelEditButton.addEventListener("click", resetForm);
dataList.addEventListener("click", handleTableClick);

const loadMoreObserver = new IntersectionObserver(
  (entries) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      loadMoreRecords();
    }
  },
  { rootMargin: "160px 0px" },
);

loadMoreObserver.observe(dataLoadSentinel);

updateRoleUI();

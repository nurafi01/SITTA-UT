document.addEventListener("DOMContentLoaded", function () {
  // ---  VALIDASI LOGIN  ---
  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const emailIn = document.getElementById("email").value;
      const passIn = document.getElementById("password").value;

      const user = dataPengguna.find(
        (u) => u.email === emailIn && u.password === passIn,
      );

      if (user) {
        sessionStorage.setItem("namaUser", user.nama);
        window.location.href = "dashboard.html";
      } else {
        // Menampilkan pop up pesan
        showModal(
          "Login Gagal",
          "Email atau password yang Anda masukkan salah.",
          "error",
        );
      }
    });
  }

  // ---  GREETING DASHBOARD (dashboard.html) ---
  const greetingElement = document.getElementById("greetingText");
  if (greetingElement) {
    const jam = new Date().getHours();
    const nama = sessionStorage.getItem("namaUser") || "Mahasiswa";
    let sapaan =
      jam < 11
        ? "Selamat Pagi"
        : jam < 15
          ? "Selamat Siang"
          : jam < 18
            ? "Selamat Sore"
            : "Selamat Malam";
    greetingElement.innerText = `${sapaan}, ${nama}!`;
  }

  // --- DROPDOWN NAVIGASI  ---
  const dropBtn = document.getElementById("dropLaporan");
  const dropContent = document.getElementById("myDropdown");

  if (dropBtn && dropContent) {
    dropBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      dropContent.classList.toggle("show");
    });

    window.addEventListener("click", function (event) {
      if (!event.target.matches("#dropLaporan")) {
        if (dropContent.classList.contains("show")) {
          dropContent.classList.remove("show");
        }
      }
    });
  }

  // --- TRACKING PENGIRIMAN (tracking.html) ---
  const btnCari = document.getElementById("btnCari");
  const areaHasil = document.getElementById("trackingResult");

  if (btnCari && areaHasil) {
    btnCari.onclick = function () {
      const noDO = document.getElementById("noDO").value;
      const res = dataTracking[noDO];

      if (res) {
        areaHasil.style.display = "block";
        document.getElementById("resNama").innerText = res.nama;
        document.getElementById("resStatus").innerText = res.status;
        document.getElementById("resEkspedisi").innerText = res.ekspedisi;
        document.getElementById("resTanggal").innerText = res.tanggalKirim;
        document.getElementById("resPaket").innerText = res.paket || "-";
        document.getElementById("resTotal").innerText = res.total;

        const list = document.getElementById("timelineList");
        list.innerHTML = "";

        res.perjalanan.forEach((p) => {
          list.innerHTML += `<li><strong>${p.waktu}</strong>: ${p.keterangan}</li>`;
        });
      } else {
        areaHasil.style.display = "none";
        showModal(
          "Data Tidak Ditemukan",
          "Nomor Delivery Order tersebut tidak terdaftar.",
          "error",
        );
      }
    };
  }

  // --- MANIPULASI TABEL STOK & COLLAPSIBLE (stok.html) ---
  const tableBody = document.getElementById("bodyTabelStok");
  const btnTambah = document.getElementById("btnTambahStok");
  const toggleBtn = document.getElementById("toggleFormBtn");
  const formCollapsible = document.getElementById("collapsibleForm");
  const toggleIcon = document.getElementById("toggleIcon");

  // Fungsi Toggle Form Tambah Data
  if (toggleBtn && formCollapsible) {
    toggleBtn.addEventListener("click", function () {
      formCollapsible.classList.toggle("active");
      toggleIcon.innerText = formCollapsible.classList.contains("active")
        ? "−"
        : "+";
    });
  }

  function renderTable() {
    if (!tableBody) return;
    tableBody.innerHTML = "";

    dataBahanAjar.forEach((item) => {
      let finalImagePath;
      if (item.isLocal) {
        finalImagePath = item.cover;
      } else {
        finalImagePath = `assets/${item.cover}`;
      }

      tableBody.innerHTML += `
                <tr>
                    <td>
                        <img src="${finalImagePath}" alt="${item.namaBarang}" style="width: 50px; height: 70px; object-fit: cover; border-radius: 4px; border: 1px solid #ddd;">
                    </td>
                    <td>${item.kodeLokasi}</td>
                    <td>${item.kodeBarang}</td>
                    <td>${item.namaBarang}</td>
                    <td>${item.jenisBarang}</td>
                    <td>${item.edisi}</td>
                    <td>${item.stok}</td>
                </tr>`;
    });
  }

  if (btnTambah) {
    btnTambah.onclick = function () {
      const lokasi = document.getElementById("inLokasi").value;
      const kode = document.getElementById("inKode").value;
      const nama = document.getElementById("inNama").value;
      const jenis = document.getElementById("inJenis").value;
      const edisi = document.getElementById("inEdisi").value;
      const stok = document.getElementById("inStok").value;
      const fileCover = document.getElementById("inCover").files[0];

      if (lokasi && kode && nama && stok) {
        let imagePath = "assets/img/default_cover.jpg";

        if (fileCover) {
          imagePath = URL.createObjectURL(fileCover);
        }

        dataBahanAjar.push({
          kodeLokasi: lokasi,
          kodeBarang: kode,
          namaBarang: nama,
          jenisBarang: jenis,
          edisi: edisi || "1",
          stok: parseInt(stok),
          cover: imagePath,
          isLocal: true,
        });

        renderTable();

        // Reset Form & Tutup Collapsible
        document.getElementById("inLokasi").value = "";
        document.getElementById("inKode").value = "";
        document.getElementById("inNama").value = "";
        document.getElementById("inEdisi").value = "";
        document.getElementById("inStok").value = "";
        document.getElementById("inCover").value = "";
        formCollapsible.classList.remove("active");
        toggleIcon.innerText = "+";

        showModal("Data stok dan cover berhasil ditambahkan!");
      } else {
        showModal("Mohon lengkapi data utama (Lokasi, Kode, Nama, dan Stok)!");
      }
    };
  }

  renderTable(); // Jalankan saat pertama kali halaman dibuka

  // --- MODAL BOX & POP-UP INTERAKTIF ---

  // Fungsi utama untuk memunculkan modal
  function showModal(title, message, type = "info") {
    const modal = document.getElementById("myModal");
    const modalBody = document.getElementById("modalBody");
    if (!modal || !modalBody) return;

    const color = type === "error" ? "#d9534f" : "#003366";
    modalBody.innerHTML = `
            <h3 style="color: ${color}; border-bottom: 2px solid #FFCC00; display: inline-block;">${title}</h3>
            <p style="margin-top: 15px;">${message}</p>
        `;
    modal.style.display = "block";
  }

  // Event Listener untuk menu Lupa Password
  document
    .getElementById("btnLupaPassword")
    ?.addEventListener("click", function (e) {
      e.preventDefault();
      showModal(
        "Lupa Password",
        "Silakan hubungi administrator IT Universitas Terbuka Daerah melalui email atau datang langsung ke kantor layanan untuk melakukan reset password akun Anda.",
      );
    });

  // Event Listener untuk menu Daftar
  document.getElementById("btnDaftar")?.addEventListener("click", function (e) {
    e.preventDefault();
    showModal(
      "Pendaftaran Akun",
      "Pendaftaran akun SITTA hanya dilakukan melalui sistem admisi resmi Universitas Terbuka. Pastikan Anda sudah terdaftar sebagai mahasiswa aktif.",
    );
  });

  // Logika menutup modal (Tetap sama)
  const modal = document.getElementById("myModal");
  const closeBtn = document.querySelector(".close-btn");
  const modalOkBtn = document.getElementById("modalOkBtn");

  [closeBtn, modalOkBtn].forEach((btn) => {
    btn?.addEventListener("click", () => {
      modal.style.display = "none";
    });
  });

  window.addEventListener("click", function (event) {
    if (event.target === modal) {
      modal.style.display = "none";
    }
  });

  // --- LOGIKA LOGOUT ---
  const btnLogout = document.getElementById("btnLogout");

  if (btnLogout) {
    btnLogout.onclick = function (e) {
      e.preventDefault();

      // Menghapus data sapaan dari session storage
      sessionStorage.removeItem("namaUser");

      // Opsional: Tampilkan pesan modal sebelum pindah halaman
      showModal(
        "Logout Berhasil",
        "Terima kasih telah menggunakan layanan SITTA UT. Anda akan dialihkan ke halaman login.",
      );

      // Pindah ke halaman login setelah jeda singkat (agar modal terlihat)
      setTimeout(() => {
        window.location.href = "index.html";
      }, 2000);
    };
  }
});

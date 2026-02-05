document.getElementById("loadWarga")?.addEventListener("click", () => {
  fetch("/api/warga")
    .then(res => res.json())
    .then(data => {
      const tbody = document.getElementById("wargaData");
      tbody.innerHTML = "";

      data.forEach(w => {
        tbody.innerHTML += `
          <tr>
            <td>${w.nik}</td>
            <td>${w.nama}</td>
            <td>${w.alamat}</td>
          </tr>
        `;
      });
    })
    .catch(err => console.error(err));
});

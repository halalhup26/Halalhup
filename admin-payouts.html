<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Halal Hub — Admin Payouts</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 16px; background: #f6f8fa; color: #111; }
    .top { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; }
    select, button { padding: 8px 12px; border-radius: 6px; border: 1px solid #ccc; font-size: 14px; }
    button { background: #0f766e; color: #fff; border: none; cursor: pointer; }
    button:disabled { opacity: 0.5; }
    table { width: 100%; border-collapse: collapse; margin-top: 16px; background: #fff; }
    th, td { border: 1px solid #ddd; padding: 10px; text-align: left; font-size: 14px; }
    th { background: #eef2f6; }
    .status { font-weight: bold; }
  </style>
</head>
<body>
  <div class="top">
    <h2 id="title">Halal Hub — Admin Payouts</h2>
    <div>
      <select id="lang" onchange="renderLang()">
        <option value="am">አማርኛ</option>
        <option value="en" selected>English</option>
        <option value="pt">Português</option>
      </select>
      <button onclick="loadPayouts()" id="refreshBtn">Refresh</button>
    </div>
  </div>

  <p id="msg">Loading...</p>

  <table>
    <thead>
      <tr>
        <th id="thSeller">Seller</th>
        <th id="thPending">Pending</th>
        <th id="thPaid">Paid</th>
        <th id="thStatus">Status</th>
        <th id="thAction">Action</th>
      </tr>
    </thead>
    <tbody id="rows"></tbody>
  </table>

  <script>
    const API_BASE = "https://halalhup.onrender.com";

    const I18N = {
      en: {
        title: "Halal Hub — Admin Payouts",
        refresh: "Refresh",
        seller: "Seller", pending: "Pending", paid: "Paid", status: "Status", action: "Action",
        markPaid: "Mark Paid", loading: "Loading...", empty: "No payout records found.",
        error: "Could not load payouts. Check Render API routes.", updated: "Marked as paid."
      },
      am: {
        title: "ሃላል ሃብ — የክፍያ አስተዳደር",
        refresh: "አድስ",
        seller: "ሻጭ", pending: "በመጠባበቅ ላይ", paid: "የተከፈለ", status: "ሁኔታ", action: "እርምጃ",
        markPaid: "ተከፍሏል በል", loading: "በመጫን ላይ...", empty: "የክፍያ መረጃ አልተገኘም።",
        error: "መረጃ ማምጣት አልተቻለም። የ Render API ይፈትሹ።", updated: "የተከፈለ ተደርጓል።"
      },
      pt: {
        title: "Halal Hub — Pagamentos Admin",
        refresh: "Atualizar",
        seller: "Vendedor", pending: "Pendente", paid: "Pago", status: "Estado", action: "Ação",
        markPaid: "Marcar Pago", loading: "Carregando...", empty: "Nenhum registro encontrado.",
        error: "Falha ao carregar. Verifique a API Render.", updated: "Marcado como pago."
      }
    };

    function t(key) {
      const lang = document.getElementById("lang").value;
      return (I18N[lang] && I18N[lang][key]) || I18N.en[key];
    }

    function renderLang() {
      document.getElementById("title").textContent = t("title");
      document.getElementById("refreshBtn").textContent = t("refresh");
      document.getElementById("thSeller").textContent = t("seller");
      document.getElementById("thPending").textContent = t("pending");
      document.getElementById("thPaid").textContent = t("paid");
      document.getElementById("thStatus").textContent = t("status");
      document.getElementById("thAction").textContent = t("action");
      loadPayouts();
    }

    async function loadPayouts() {
      const msg = document.getElementById("msg");
      const tbody = document.getElementById("rows");
      msg.textContent = t("loading");
      tbody.innerHTML = "";

      try {
        const res = await fetch(`${API_BASE}/api/admin/payouts-summary`);
        if (!res.ok) throw new Error("HTTP " + res.status);
        const data = await res.json();
        if (!Array.isArray(data) || data.length === 0) {
          msg.textContent = t("empty");
          return;
        }
        msg.textContent = "";
        data.forEach(item => {
          const tr = document.createElement("tr");
          const isPending = Number(item.pending_amount || 0) > 0;
          tr.innerHTML = `
            <td>${item.seller_name || item.seller_id}</td>
            <td>${item.pending_amount ?? 0}</td>
            <td>${item.paid_amount ?? 0}</td>
            <td class="status">${item.status || (isPending ? "pending" : "paid")}</td>
            <td>
              <button ${isPending ? "" : "disabled"} onclick="markPaid(${item.seller_id})">${t("markPaid")}</button>
            </td>
          `;
          tbody.appendChild(tr);
        });
      } catch (e) {
        msg.textContent = t("error");
      }
    }

    async function markPaid(sellerId) {
      try {
        const res = await fetch(`${API_BASE}/api/admin/payouts/mark-paid`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ seller_id: sellerId })
        });
        if (!res.ok) throw new Error("HTTP " + res.status);
        document.getElementById("msg").textContent = t("updated");
        loadPayouts();
      } catch (e) {
        document.getElementById("msg").textContent = t("error");
      }
    }

    renderLang();
  </script>
</body>
</html>

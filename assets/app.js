(function () {
  // Valores padrão (usados se o arquivo de configuração não carregar).
  var cfg = {
    whatsapp: "5547991134615",
    instagram: "",
    preco_pla_kg: 120,
    preco_petg_kg: 100,
    custo_hora: 0.96,
    margem: 100,
    modelos: []
  };
  var material = "PLA";

  var $ = function (id) { return document.getElementById(id); };
  var brl = function (v) { return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }); };
  var num = function (v) { var n = parseFloat(String(v).replace(",", ".")); return isFinite(n) && n > 0 ? n : 0; };
  var esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var safeUrl = function (u) { u = String(u || "").trim(); return /^(https?:\/\/|\/)/i.test(u) ? u : ""; };

  function waLink(text) {
    var fone = String(cfg.whatsapp || "").replace(/\D/g, "");
    return "https://wa.me/" + fone + (text ? "?text=" + encodeURIComponent(text) : "");
  }

  function calcular() {
    var h = num($("horas").value) + num($("minutos").value) / 60;
    var g = num($("gramas").value);
    var kg = material === "PLA" ? num(cfg.preco_pla_kg) : num(cfg.preco_petg_kg);
    var custo = (g * kg) / 1000 + h * num(cfg.custo_hora);
    var total = custo * (1 + num(cfg.margem) / 100);
    $("total").textContent = brl(total);
    var msg = "Olá! Vim pelo site da Flow 3D Decor e quero fazer uma encomenda.\n" +
      "Material: " + material + "\n" +
      "Tempo de impressão: " + (num($("horas").value)) + "h " + (num($("minutos").value)) + "min\n" +
      "Filamento: " + g + " g\n" +
      "Orçamento prévio: " + brl(total) + "\n" +
      "Link do modelo: ";
    $("wa-calc").href = waLink(msg);
  }

  function aplicar() {
    var geral = waLink("Olá! Vim pelo site da Flow 3D Decor e gostaria de fazer um orçamento.");
    document.querySelectorAll("a.wa").forEach(function (a) {
      a.href = geral; a.target = "_blank"; a.rel = "noopener";
    });
    $("wa-calc").target = "_blank"; $("wa-calc").rel = "noopener";

    var insta = safeUrl(cfg.instagram);
    document.querySelectorAll("a.insta").forEach(function (a) {
      if (insta) { a.href = insta; a.hidden = false; } else { a.hidden = true; }
    });

    if (cfg.titulo) {
      var partes = String(cfg.titulo).split("|");
      $("titulo").innerHTML = "<span>" + esc(partes[0].trim()) + "</span>" +
        (partes[1] ? ' <span class="pink">' + esc(partes[1].trim()) + "</span>" : "");
    }
    if (cfg.subtitulo) $("subtitulo").textContent = cfg.subtitulo;


    var lista = Array.isArray(cfg.modelos) ? cfg.modelos : [];
    if (lista.length) {
      $("galeria").innerHTML = lista.map(function (m) {
        var img = safeUrl(m.foto);
        var link = safeUrl(m.link);
        var pedir = waLink("Olá! Vim pelo site da Flow 3D Decor e quero encomendar: " + (m.nome || "") + (link ? "\n" + link : ""));
        return '<article class="model">' +
          (img ? '<img loading="lazy" src="' + esc(img) + '" alt="' + esc(m.nome) + ' impresso em 3D">' : '<div class="ph">' + esc(m.nome) + '</div>') +
          '<h3>' + esc(m.nome) + '</h3>' +
          (m.descricao ? '<p>' + esc(m.descricao) + '</p>' : '') +
          '<a href="' + esc(pedir) + '" target="_blank" rel="noopener" style="font-weight:600">Quero este →</a>' +
          '</article>';
      }).join("");
    }
    calcular();
  }

  document.querySelectorAll(".toggle button").forEach(function (b) {
    b.addEventListener("click", function () {
      material = b.getAttribute("data-mat");
      document.querySelectorAll(".toggle button").forEach(function (x) {
        x.setAttribute("aria-pressed", x === b ? "true" : "false");
      });
      calcular();
    });
  });
  ["horas", "minutos", "gramas"].forEach(function (id) { $(id).addEventListener("input", calcular); });
  $("ano").textContent = new Date().getFullYear();

  aplicar();
  fetch("/content/config.json", { cache: "no-store" })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (data) { if (data) { cfg = Object.assign(cfg, data); aplicar(); } })
    .catch(function () {});
})();

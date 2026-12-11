(function () {
  var rooms = Array.prototype.slice.call(document.querySelectorAll(".room"));
  var floors = Array.prototype.slice.call(document.querySelectorAll(".floor"));
  var kits = {
    pudra: "Пудра",
    zhemchug: "Жемчуг",
    karamel: "Карамель"
  };
  var chosen = "pudra";

  function openRoom(id) {
    rooms.forEach(function (room) {
      var on = room.id === id;
      room.hidden = !on;
      room.classList.toggle("is-on", on);
    });
    floors.forEach(function (button) {
      button.setAttribute("aria-current", button.dataset.room === id ? "page" : "false");
    });
    if (history.replaceState) history.replaceState(null, "", "#" + id);
  }

  floors.forEach(function (button) {
    button.addEventListener("click", function () { openRoom(button.dataset.room); });
  });
  document.querySelectorAll("[data-jump]").forEach(function (button) {
    button.addEventListener("click", function () { openRoom(button.dataset.jump); });
  });

  var ring = document.querySelector(".ring .value");
  var meterLabel = document.getElementById("meter-label");
  function paintMeter() {
    var boxes = document.querySelectorAll("[data-part]");
    var on = 0;
    boxes.forEach(function (box) { if (box.checked) on += 1; });
    var length = 97.4;
    ring.style.strokeDashoffset = String(length * (1 - on / 4));
    meterLabel.textContent = "Комплектность: " + on + " из 4";
  }
  document.querySelectorAll("[data-part]").forEach(function (box) {
    box.addEventListener("change", paintMeter);
  });
  paintMeter();

  document.querySelectorAll("[data-kit]").forEach(function (button) {
    button.addEventListener("click", function () {
      chosen = button.dataset.kit;
      document.querySelectorAll("[data-kit]").forEach(function (other) {
        other.setAttribute("aria-pressed", other === button ? "true" : "false");
      });
      var select = document.querySelector("#letter select");
      if (select) select.value = kits[chosen];
    });
  });

  var stack = document.getElementById("stack");
  var count = document.getElementById("lamella-count");
  var fill = document.getElementById("press-fill");
  var lamellas = 0;
  function paintCount() {
    count.textContent = "В пакете " + lamellas + " " + plural(lamellas);
  }
  function plural(n) {
    var n10 = n % 10;
    var n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return "ламель";
    if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return "ламели";
    return "ламелей";
  }
  document.getElementById("add-lamella").addEventListener("click", function () {
    if (lamellas >= 12) {
      count.textContent = "В учебном пакете уже 12 ламелей";
      return;
    }
    var strip = document.createElement("div");
    strip.className = "lamella";
    stack.appendChild(strip);
    lamellas += 1;
    paintCount();
  });
  document.getElementById("clear-stack").addEventListener("click", function () {
    stack.textContent = "";
    lamellas = 0;
    fill.parentElement.classList.remove("run");
    fill.style.height = "0";
    paintCount();
  });
  document.getElementById("press-pack").addEventListener("click", function () {
    var bar = fill.parentElement;
    bar.classList.remove("run");
    void bar.offsetWidth;
    bar.classList.add("run");
    if (lamellas === 0) count.textContent = "Сначала положите хотя бы одну ламель";
  });

  document.querySelectorAll(".box button").forEach(function (button) {
    button.addEventListener("click", function () {
      var panel = document.getElementById(button.getAttribute("aria-controls"));
      var open = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", open ? "false" : "true");
      panel.classList.toggle("open", !open);
    });
  });

  document.getElementById("letter").addEventListener("submit", function (event) {
    event.preventDefault();
    var data = new FormData(event.currentTarget);
    var parts = [];
    document.querySelectorAll("[data-part]").forEach(function (box) {
      if (box.checked) parts.push(box.parentElement.textContent.trim());
    });
    var text = [
      "Письмо с витрины «Бантик».",
      "Имя: " + data.get("name"),
      "Комплект: " + data.get("kit"),
      "Участок: " + (data.get("place") || "не указан"),
      "Отмечено: " + (parts.join(", ") || "ничего"),
      "Ламелей в учебном пакете: " + lamellas,
      "Заметка: " + (data.get("note") || "нет"),
      "Эскиз витрины, не спецификация завода."
    ].join("\n");
    var status = document.getElementById("letter-status");
    var fallback = document.getElementById("letter-fallback");
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        status.textContent = "Письмо скопировано. Вставьте его в свою почту.";
        fallback.hidden = true;
      }).catch(function () {
        showFallback(text);
      });
    } else {
      showFallback(text);
    }
    function showFallback(value) {
      fallback.hidden = false;
      fallback.value = value;
      fallback.focus();
      fallback.select();
      status.textContent = "Буфер недоступен. Письмо в поле ниже, скопируйте его сами.";
    }
  });

  var start = (location.hash || "#krylco").slice(1);
  if (document.getElementById(start)) openRoom(start);
})();

document.addEventListener("DOMContentLoaded", function () {
  initNavbarScroll();
  initSmoothScroll();
  renderCapabilitySunburst();

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      renderCapabilitySunburst();
    });
  }
});

function initNavbarScroll() {
  var header = document.getElementById("siteHeader");
  if (!header) return;

  function updateHeaderBorder() {
    if (window.scrollY > 10) {
      header.classList.add("is-scrolled");
    } else {
      header.classList.remove("is-scrolled");
    }
  }

  updateHeaderBorder();
  window.addEventListener("scroll", updateHeaderBorder, { passive: true });
}

function initSmoothScroll() {
  var header = document.getElementById("siteHeader");
  var anchors = document.querySelectorAll('a[href^="#"]');

  anchors.forEach(function (anchor) {
    anchor.addEventListener("click", function (e) {
      var targetId = anchor.getAttribute("href");
      if (!targetId || targetId === "#") return;

      if (targetId === "#top") {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      var targetEl = document.querySelector(targetId);
      if (targetEl && targetEl.offsetParent !== null) {
        e.preventDefault();
        var headerHeight = header ? header.offsetHeight : 0;
        var targetPosition = targetEl.getBoundingClientRect().top + window.scrollY - headerHeight;

        window.scrollTo({
          top: targetPosition,
          behavior: "smooth"
        });
      }
    });
  });
}

function renderCapabilitySunburst() {
  var canvas = document.getElementById("sunburstCanvas");
  if (!canvas) return;
  var ctx = canvas.getContext("2d");

  var dpr = window.devicePixelRatio || 1;
  var logicalSize = 880;
  canvas.width = logicalSize * dpr;
  canvas.height = logicalSize * dpr;
  ctx.scale(dpr, dpr);

  var cx = logicalSize / 2;
  var cy = logicalSize / 2;
  var fontStack = "'Figtree', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
  var displayStack = "'Poppins', -apple-system, BlinkMacSystemFont, sans-serif";

  var data = [
    {
      name: ["Hardware", "Engineering"],
      color: "#f7dce4",
      outerColor: "#f2cbd7",
      items: ["Solid Edge", "Auto-CAD"]
    },
    {
      name: ["Panel/", "Cabinet", "Manufacturing"],
      color: "#e6e9f2",
      outerColor: "#d6dceb",
      items: ["PLC & Control Desk", "VFD & Soft-starter", "Pneumatic", "MCC & PCC", "EX-Proof"]
    },
    {
      name: ["Site", "Installation"],
      color: "#fce3de",
      outerColor: "#f8d2ca",
      items: ["Supervision", "Installation", "Cables & Trays", "Sensors", "Field Devices"]
    },
    {
      name: ["Software", "Engineering"],
      color: "#fde8d2",
      outerColor: "#fad9b8",
      items: ["PCS7", "PLC S7 400F/H", "VFD / Servo / SIMOTION", "HMI", "SCADA Systems"]
    },
    {
      name: ["Commissioning"],
      color: "#e4f2d8",
      outerColor: "#d5e8c5",
      items: ["PCS7", "PLC", "DCS", "DC Drives", "VFD / Servo"]
    },
    {
      name: ["Automation", "IT"],
      color: "#dcf0f7",
      outerColor: "#c7e5f0",
      items: ["Automated MIS", "SCADA Data Logging"]
    }
  ];

  var centerRadius = 120;
  var innerRingStart = 123;
  var innerRingEnd = 235;
  var outerRingStart = 242;
  var outerRingEnd = 280;
  var labelRadius = 296;
  var startAngleOffset = -Math.PI / 2 - 0.25;

  function drawWedge(rIn, rOut, aStart, aEnd, fillStyle) {
    ctx.beginPath();
    ctx.arc(cx, cy, rOut, aStart, aEnd, false);
    ctx.arc(cx, cy, rIn, aEnd, aStart, true);
    ctx.closePath();
    ctx.fillStyle = fillStyle;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();
  }

  var totalItems = data.reduce(function (sum, cat) {
    return sum + cat.items.length;
  }, 0);

  var currentAngle = startAngleOffset;

  data.forEach(function (cat) {
    var catSpan = (cat.items.length / totalItems) * Math.PI * 2;
    var catStart = currentAngle;
    var catEnd = currentAngle + catSpan;

    drawWedge(innerRingStart, innerRingEnd, catStart, catEnd, cat.color);

    var midCatAngle = (catStart + catEnd) / 2;
    var midInnerR = (innerRingStart + innerRingEnd) / 2;
    var lx = cx + Math.cos(midCatAngle) * midInnerR;
    var ly = cy + Math.sin(midCatAngle) * midInnerR;

    ctx.fillStyle = "#1e293b";
    ctx.font = "600 13.5px " + fontStack;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    var lineHeight = 16;
    var startY = ly - ((cat.name.length - 1) * lineHeight) / 2;
    cat.name.forEach(function (line, idx) {
      ctx.fillText(line, lx, startY + idx * lineHeight);
    });

    var subAngle = catStart;
    cat.items.forEach(function (item) {
      var itemSpan = (1 / totalItems) * Math.PI * 2;
      var itemStart = subAngle;
      var itemEnd = subAngle + itemSpan;

      drawWedge(outerRingStart, outerRingEnd, itemStart + 0.006, itemEnd - 0.006, cat.outerColor);

      var midItemAngle = (itemStart + itemEnd) / 2;
      var tx = cx + Math.cos(midItemAngle) * labelRadius;
      var ty = cy + Math.sin(midItemAngle) * labelRadius;

      var norm = ((midItemAngle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);

      if (norm > Math.PI * 0.55 && norm < Math.PI * 1.45) {
        ctx.textAlign = "right";
      } else if (norm <= Math.PI * 0.45 || norm >= Math.PI * 1.55) {
        ctx.textAlign = "left";
      } else {
        ctx.textAlign = "center";
      }

      ctx.fillStyle = "#475569";
      ctx.font = "600 13px " + fontStack;
      ctx.textBaseline = "middle";
      ctx.fillText(item, tx, ty);

      subAngle = itemEnd;
    });

    currentAngle = catEnd;
  });

  var hubGrad = ctx.createRadialGradient(cx, cy, centerRadius * 0.45, cx, cy, centerRadius);
  hubGrad.addColorStop(0, "#ffffff");
  hubGrad.addColorStop(1, "#f2f3f5");

  ctx.beginPath();
  ctx.arc(cx, cy, centerRadius, 0, Math.PI * 2);
  ctx.fillStyle = hubGrad;
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = "#dcdfe4";
  ctx.stroke();

  ctx.fillStyle = "#0f172a";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "700 16.5px " + displayStack;
  ctx.fillText("TURNKEY", cx, cy - 60);
  ctx.fillText("AUTOMATION", cx, cy - 38);
  ctx.font = "600 11.5px " + displayStack;
  ctx.fillStyle = "#475569";
  ctx.fillText("SOLUTION", cx, cy - 19);

  var pmGrad = ctx.createLinearGradient(cx, cy - 5, cx, cy + 94);
  pmGrad.addColorStop(0, "#f5f5f5");
  pmGrad.addColorStop(0.5, "#eeeeee");
  pmGrad.addColorStop(1, "#e0e0e0");

  ctx.beginPath();
  ctx.ellipse(cx, cy + 44, 88, 50, 0, 0, Math.PI * 2);
  ctx.fillStyle = pmGrad;
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = "#d2d5da";
  ctx.stroke();

  ctx.fillStyle = "#0f172a";
  ctx.font = "700 16.5px " + displayStack;
  ctx.fillText("PROJECT", cx, cy + 38);
  ctx.font = "600 11.5px " + displayStack;
  ctx.fillStyle = "#475569";
  ctx.fillText("MANAGEMENT", cx, cy + 57);
}

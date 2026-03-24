const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

let polys = [];
let currentPoly = null;
let mode = "idle";
let selectedPoint = null;
let showGrid = false;

// 🎯 KEYBOARD CONTROLS
document.addEventListener("keydown", (e) => {

  if (e.key === "b") {
    currentPoly = [];
    polys.push(currentPoly);
    mode = "draw";
  }

  if (e.key === "d") mode = "delete";
  if (e.key === "m") mode = "move";

  if (e.key === "r") draw();

  if (e.key === "q") {
    alert("Program Ended");
    location.reload();
  }

  // ✅ GRID TOGGLE
  if (e.key === "g") {
    showGrid = !showGrid;
    draw();
  }

  // ✅ SAVE IMAGE
  if (e.key === "s") {
    const link = document.createElement("a");
    link.download = "drawing.png";
    link.href = canvas.toDataURL();
    link.click();
  }

  updateInfo();
});

// 🎯 MOUSE CLICK
canvas.addEventListener("mousedown", (e) => {
  const x = e.offsetX;
  const y = e.offsetY;

  if (mode === "draw" && currentPoly) {
    currentPoly.push({ x, y });
  }

  if (mode === "delete") {
    deletePoint(x, y);
  }

  if (mode === "move") {
    selectedPoint = findNearestPoint(x, y);
  }

  draw();
});

// 🎯 DRAG MOVE
canvas.addEventListener("mousemove", (e) => {
  if (mode === "move" && selectedPoint) {
    selectedPoint.x = e.offsetX;
    selectedPoint.y = e.offsetY;
    draw();
  }
});

canvas.addEventListener("mouseup", () => {
  selectedPoint = null;
});

// 🎯 DRAW GRID
function drawGrid() {
  const size = 25;

  ctx.strokeStyle = "#ddd";

  for (let x = 0; x < canvas.width; x += size) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }

  for (let y = 0; y < canvas.height; y += size) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }
}

// 🎯 DRAW FUNCTION
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (showGrid) drawGrid();

  polys.forEach(poly => {
    if (poly.length === 0) return;

    ctx.beginPath();
    ctx.moveTo(poly[0].x, poly[0].y);

    for (let i = 1; i < poly.length; i++) {
      ctx.lineTo(poly[i].x, poly[i].y);
    }

    ctx.strokeStyle = "#000";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Draw points
    poly.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
      ctx.fillStyle = (p === selectedPoint) ? "red" : "blue";
      ctx.fill();
    });
  });
}

// 🎯 FIND NEAREST POINT
function findNearestPoint(x, y) {
  let minDist = Infinity;
  let nearest = null;

  polys.forEach(poly => {
    poly.forEach(p => {
      let dist = Math.hypot(p.x - x, p.y - y);
      if (dist < minDist && dist < 15) {
        minDist = dist;
        nearest = p;
      }
    });
  });

  return nearest;
}

// 🎯 DELETE POINT
function deletePoint(x, y) {
  polys.forEach(poly => {
    for (let i = 0; i < poly.length; i++) {
      let p = poly[i];
      if (Math.hypot(p.x - x, p.y - y) < 10) {
        poly.splice(i, 1);
        break;
      }
    }
  });

  polys = polys.filter(poly => poly.length > 0);
}

// 🎯 UPDATE LEFT MENU INFO
function updateInfo() {
  document.getElementById("mode").innerText =
    "Mode: " + mode.toUpperCase() +
    (showGrid ? " | Grid: ON" : " | Grid: OFF");
}

// INITIAL
draw();
updateInfo();
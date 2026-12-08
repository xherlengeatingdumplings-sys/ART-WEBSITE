
const canvas = document.getElementById("drawingCanvas");
const ctx = canvas.getContext("2d");

const sizeInput = document.getElementById("size");
const opacityInput = document.getElementById("opacity");
const colorInput = document.getElementById("color");

let drawing = false;
let tool = "brush";
let lastX = 0;
let lastY = 0;

let history = [];
let historyIndex = -1;


// SET UP CANVAS
function resizeCanvas() {
  const oldCanvas = document.createElement("canvas");

  if (canvas.width && canvas.height) {
    oldCanvas.width = canvas.width;
    oldCanvas.height = canvas.height;
    oldCanvas.getContext("2d").drawImage(canvas, 0, 0);
  }

  const rect = canvas.getBoundingClientRect();
  const ratio = window.devicePixelRatio || 1;

  canvas.width = rect.width * ratio;
  canvas.height = rect.height * ratio;

  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.fillStyle = "#f8f6e9";
  ctx.fillRect(0, 0, rect.width, rect.height);

  if (oldCanvas.width) {
    ctx.drawImage(
      oldCanvas,
      0, 0, oldCanvas.width, oldCanvas.height,
      0, 0, rect.width, rect.height
    );
  }

  if (historyIndex === -1) saveHistory();
}

window.addEventListener("load", resizeCanvas);
window.addEventListener("resize", resizeCanvas);


// SAVE HISTORY FOR UNDO
function saveHistory() {
  const image = canvas.toDataURL();

  history = history.slice(0, historyIndex + 1);
  history.push(image);

  if (history.length > 30) history.shift();

  historyIndex = history.length - 1;
}


// UNDO
function undo() {
  if (historyIndex <= 0) return;

  historyIndex--;

  const image = new Image();

  image.onload = function() {
    const rect = canvas.getBoundingClientRect();

    ctx.clearRect(0, 0, rect.width, rect.height);
    ctx.fillStyle = "#f8f6e9";
    ctx.fillRect(0, 0, rect.width, rect.height);
    ctx.drawImage(image, 0, 0, rect.width, rect.height);
  };

  image.src = history[historyIndex];
}


// SELECT TOOL
function setTool(selected) {
  tool = selected;

  document.getElementById("brush").classList.remove("active");
  document.getElementById("eraser").classList.remove("active");

  document.getElementById(selected).classList.add("active");

  document.getElementById("toolStatus").textContent =
    "TOOL: " + selected.toUpperCase();
}


// SELECT COLOR
function chooseColor(color) {
  colorInput.value = color;
  setTool("brush");
}


// BRUSH SIZE
sizeInput.addEventListener("input", function() {
  document.getElementById("sizeValue").textContent = this.value;
});


// OPACITY
opacityInput.addEventListener("input", function() {
  document.getElementById("opacityValue").textContent = this.value;
});


// GET MOUSE / TOUCH POSITION
function getPosition(e) {
  const rect = canvas.getBoundingClientRect();

  return {
    x: e.clientX - rect.left,
    y: e.clientY - rect.top
  };
}


// START DRAWING
canvas.addEventListener("pointerdown", function(e) {
  drawing = true;

  canvas.setPointerCapture(e.pointerId);

  const pos = getPosition(e);

  lastX = pos.x;
  lastY = pos.y;

  ctx.beginPath();
  ctx.arc(lastX, lastY, Number(sizeInput.value) / 2, 0, Math.PI * 2);

  ctx.fillStyle = tool === "eraser"
    ? "#f8f6e9"
    : colorInput.value;

  ctx.globalAlpha = tool === "eraser"
    ? 1
    : Number(opacityInput.value) / 100;

  ctx.fill();
  ctx.globalAlpha = 1;
});


// DRAW
canvas.addEventListener("pointermove", function(e) {
  const pos = getPosition(e);

  document.getElementById("coordinates").textContent =
    "X: " + Math.round(pos.x) + " / Y: " + Math.round(pos.y);

  if (!drawing) return;

  ctx.beginPath();
  ctx.moveTo(lastX, lastY);
  ctx.lineTo(pos.x, pos.y);

  ctx.lineWidth = Number(sizeInput.value);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  ctx.strokeStyle = tool === "eraser"
    ? "#f8f6e9"
    : colorInput.value;

  ctx.globalAlpha = tool === "eraser"
    ? 1
    : Number(opacityInput.value) / 100;

  ctx.stroke();
  ctx.globalAlpha = 1;

  lastX = pos.x;
  lastY = pos.y;
});


// STOP DRAWING
function stopDrawing() {
  if (!drawing) return;

  drawing = false;
  saveHistory();
}

canvas.addEventListener("pointerup", stopDrawing);
canvas.addEventListener("pointercancel", stopDrawing);


// CLEAR CANVAS
function clearCanvas() {
  if (!confirm("Are you sure you want to clear your artwork?")) return;

  const rect = canvas.getBoundingClientRect();

  ctx.clearRect(0, 0, rect.width, rect.height);
  ctx.fillStyle = "#f8f6e9";
  ctx.fillRect(0, 0, rect.width, rect.height);

  saveHistory();
}


// NEW CANVAS
function newCanvas() {
  clearCanvas();
}


// DOWNLOAD ARTWORK
function saveArt() {
  const downloadCanvas = document.createElement("canvas");

  downloadCanvas.width = canvas.width;
  downloadCanvas.height = canvas.height;

  const downloadCtx = downloadCanvas.getContext("2d");

  downloadCtx.fillStyle = "#f8f6e9";
  downloadCtx.fillRect(0, 0, downloadCanvas.width, downloadCanvas.height);

  downloadCtx.drawImage(canvas, 0, 0);

  const link = document.createElement("a");

  link.download = "my-studio-404-artwork.png";
  link.href = downloadCanvas.toDataURL("image/png");
  link.click();
}


// INITIAL CANVAS
resizeCanvas();


// =================================
// BACKGROUND MUSIC PLAYER
// =================================

const music = document.getElementById("background-music");
const playButton = document.getElementById("play-btn");
const muteButton = document.getElementById("mute-btn");
const volumeSlider = document.getElementById("volume");

music.volume = 0.5;


// PLAY AND PAUSE
playButton.addEventListener("click", function() {

  if (music.paused) {

    music.play()
      .then(function() {
        playButton.textContent = "Ⅱ PAUSE";
      })
      .catch(function(error) {
        console.log("Music error:", error);
        alert("Music could not play. Please check your MP3 filename.");
      });

  } else {

    music.pause();
    playButton.textContent = "▶ PLAY";

  }

});


// MUTE AND UNMUTE
muteButton.addEventListener("click", function() {

  music.muted = !music.muted;

  muteButton.textContent = music.muted
    ? "♫ UNMUTE"
    : "♫ MUTE";

});


// VOLUME CONTROL
volumeSlider.addEventListener("input", function() {

  music.volume = this.value / 100;

  if (music.volume > 0) {
    music.muted = false;
    muteButton.textContent = "♫ MUTE";
  }

});



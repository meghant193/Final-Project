
let bgImage;
let music;

let audioContext;
let analyser;
let sourceNode;

let waveformData;
let spectrumData;
let flakes = [];
let clickGroup = 0;
let lyrics = [
  {  time: 5.0, text: "I love those J-I-N-G-L-E bells" },
  { time: 9.0, text: "Oh, those holiday J-I-N-G-L-E bells" },
  { time: 15.0, text: "Oh, those happy J-I-N-G-L-E B-E double L-S" },
  { time: 21.0, text: "I love those J-I-N-G-L-E bells" },
  { time: 27.0, text: "Jingle bells, jingle bells" },
  { time: 30.0, text: "Jingle all the way" },
  { time: 33.0, text: "Oh, what fun it is to ride" },
  { time: 36.0, text: "In a one-horse open sleigh" },
  { time: 38.0, text: "Jingle bells, jingle bells" },
  { time: 42.0, text: "Jingle all the way" },
  { time: 44.0, text: "Oh, what fun it is to ride" },
  { time: 47.0, text: "In a one-horse open sleigh" },
  { time: 50.0, text: "Dashing through the snow" },
  { time: 53.0, text: "In a one-horse open sleigh" },
  { time: 55.0, text: "O'er the fields we go" },
  { time: 58.0, text: "Laughing all the way" },
  { time: 61.0, text: "Bells on bob-tail ring" },
  { time: 64.0, text: "Making our spirits bright" },
  { time: 66.0, text: "What fun it is to ride and sing" },
  { time: 69.0, text: "A sleighing song tonight" },
  { time: 83.0, text: "Jingle bells, jingle, jingle bells" },
  { time: 86.0, text: "Jingle all the way" },
  { time: 89.0, text: "Oh, what fun it is to ride" },
  { time: 91.0, text: "In a one-horse open sleigh" },
  { time: 93.0, text: "I love those J-I-N-G-L-E bells" },
  { time: 98.0, text: "Oh, those holiday J-I-N-G-L-E bells" },
  { time: 104.0, text: "Oh, those happy J-I-N-G-L-E B-E double L-S" },
  { time: 109.0, text: "I love those jingle bells all the way" },
  { time: 114.0, text: "Jingle all the way" },
  { time: 119.0, text: "Merry Christmas!" },
  ];

function setup() {
  createCanvas(800, 500);
  angleMode(DEGREES);

  loadImage("background.png")
    .then(img => {
      bgImage = img;
    })
    .catch(error => {
      console.error("Background loading failed:", error);
    });

music = new Audio("Jingle Bells.mp3");
music.loop = true;
music.volume = 0.5;

audioContext = new (window.AudioContext || window.webkitAudioContext)();

analyser = audioContext.createAnalyser();
analyser.fftSize = 1024;

sourceNode = audioContext.createMediaElementSource(music);

sourceNode.connect(analyser);
analyser.connect(audioContext.destination);

waveformData = new Uint8Array(analyser.fftSize);
spectrumData = new Uint8Array(analyser.frequencyBinCount);

}

function draw() {
  if (bgImage) {
    image(bgImage, 0, 0, width, height);
  } else {
    background(20, 40, 70);
  }
  analyser.getByteTimeDomainData(waveformData);
analyser.getByteFrequencyData(spectrumData);

let wave = Array.from(waveformData, value => (value - 128) / 128);

function getBandEnergy(low, high) {
  let nyquist = audioContext.sampleRate / 2;

  let start = floor(low / nyquist * spectrumData.length);
  let end = floor(high / nyquist * spectrumData.length);

  let sum = 0;
  let count = 0;

  for (let i = start; i <= end; i++) {
    sum += spectrumData[i];
    count++;
  }

  return count > 0 ? sum / count / 255 : 0;
}

let bassBoost = getBandEnergy(20, 150);
let trebleBoost = getBandEnergy(300, 3000);

  noFill();
  let waveWidth = 280;
  let startX = width / 2 - waveWidth - 40;
  let endX = width / 2 - 40;
  let baseY = height / 2 - 85;

  let dynamicEnergy = max(bassBoost, trebleBoost);

  for (let layer = 0; layer < 4; layer++) {
    let waveAlpha = map(layer, 0, 3, 255, 60);
    stroke(255, waveAlpha);
    strokeWeight(map(layer, 0, 3, 2.8, 1));

    beginShape();
    for (let x = startX; x <= endX; x += 3) {
      let normX = map(x, startX, endX, 0, 1);

      
      let envelope = pow(sin(normX * 180), 1.5);

     
      let waveIndex = floor(map(normX, 0, 1, 0, wave.length - 1));
      let liveSample = wave[waveIndex]; 

    
      let maxHeight = map(dynamicEnergy, 0, 1, 3, 85) * (1 - layer * 0.14);
      let frequency = 2.5 + layer * 0.7;
      let speed = frameCount * (7 - layer * 1.3);

      let sinePart = sin(normX * 360 * frequency - speed) * maxHeight;
      let audioRipple = liveSample * 110 * (1 - layer * 0.2);

      let y = baseY + (sinePart + audioRipple) * envelope;
      vertex(x, y);
    }
    endShape();
  }

  for (let i = 0; i < flakes.length; i++) {
    for (let j = i + 1; j < flakes.length; j++) {
      let a = flakes[i];
      let b = flakes[j];

      if (a.group !== b.group) {
        let d = dist(a.x, a.y, b.x, b.y);
        let collisionDistance = (a.size + b.size) * 0.7;

        if (d < collisionDistance && (!a.c || !b.c)) {
          let colors = [
            [255, 80, 120],
            [80, 220, 255],
            [255, 210, 70],
            [190, 100, 255],
            [100, 255, 160],
            [255, 150, 220]
          ];

          let colorA = random(colors);
          let colorB = random(colors);

          if (!a.c) a.c = color(colorA[0], colorA[1], colorA[2]);
          if (!b.c) b.c = color(colorB[0], colorB[1], colorB[2]);
        }
      }
    }
  }

  for (let i = flakes.length - 1; i >= 0; i--) {
    let f = flakes[i];

    f.x += f.vx;
    f.y += f.vy;
    f.rotation += f.spin;
    f.life--;

    push();
    translate(f.x, f.y);
    rotate(f.rotation);

    if (f.c) {
      stroke(f.c);
    } else {
      stroke(255, 255, 255, 230);
    }

    strokeWeight(1.8);
    noFill();

    for (let j = 0; j < 6; j++) {
      rotate(60);

      line(0, 0, 0, -f.size);
      line(0, -f.size * 0.55, -f.size * 0.25, -f.size * 0.8);
      line(0, -f.size * 0.55, f.size * 0.25, -f.size * 0.8);
    }

    pop();

    if (f.life <= 0 || f.y > height + 30) {
      flakes.splice(i, 1);
    }
  }
  writeLyrics();
}

function writeLyrics() {
  let currentLyric= "";
  for (let i = 0; i < lyrics.length; i++) {
    if (music.currentTime >= lyrics[i].time) {
      currentLyric = lyrics[i].text;
    }
  }
if (currentLyric === "Merry Christmas!") {
    push();
    textFont("cursive");
    textSize(68);
    textStyle(ITALIC);
    drawingContext.textAlign = "center";
    drawingContext.textBaseline = "middle";
    let textGradient = drawingContext.createLinearGradient(
    width / 2 - 220, 0,
    width / 2 + 220, 0);
    textGradient.addColorStop(0, "rgb(255, 50, 70)");   // Bright Red
    textGradient.addColorStop(1, "rgb(50, 255, 110)");  // Bright Green
    drawingContext.shadowOffsetX = 0;
    drawingContext.shadowOffsetY = 0;
    drawingContext.shadowBlur = 22;
    drawingContext.shadowColor = "rgb(255, 80, 100)";
    drawingContext.fillStyle = textGradient;
    drawingContext.fillText("Merry Christmas!", width / 2, height / 2);
    drawingContext.shadowBlur = 8;
    drawingContext.shadowColor = "rgb(120, 255, 150)";
    drawingContext.strokeStyle = "rgba(255, 255, 255, 0.85)";
    drawingContext.lineWidth = 1.5;
    drawingContext.strokeText("Merry Christmas!", width / 2, height / 2);
    pop();
  }
  else if (currentLyric !== "") {
    push();
    textAlign(CENTER,CENTER);
    textSize(30);
    textStyle(BOLD);
    noStroke();
    drawingContext.shadowOffsetX = 5;
    drawingContext.shadowOffsetY = -5;
    drawingContext.shadowBlur = 10;
    drawingContext.shadowColor = 'yellow';
    fill(255,255,60);
    text(currentLyric, width / 2, height/2);
    pop();
  }
}

function mousePressed() {
  if (mouseX < 0 || mouseX > width || mouseY < 0 || mouseY > height) {
    return;
  }

  clickGroup++;

  for (let i = 0; i < 25; i++) {
    flakes.push({
      x: mouseX,
      y: mouseY,
      vx: random(-2, 2),
      vy: random(-2, 2),
      size: random(5, 12),
      rotation: random(360),
      spin: random(-0.04, 0.04),
      life: random(100, 200),
      group: clickGroup,
      c: null
    });
  }
}

async function keyPressed() {
  if (key === "m" || key === "M") {

    await audioContext.resume();

    if (music.paused) {
      music.play()
        .then(() => {
          console.log("Music started");
        })
        .catch(error => {
          console.error("Music playback failed:", error);
        });
    } else {
      music.pause();
      console.log("Music paused");
    }

    return false;
  }
}


let bgImage;
let fft;
let music;
let flakes = [];
let clickGroup = 0;
let lyrics = [
  {  time: 5.0, text: "I love those J-I-N-G-L-E bells" },
  { time: 9.0, text: "Oh, those holiday J-I-N-G-L-E bells" },
  { time: 15.0, text: "Oh, those happy J-I-N-G-L-E B-E double L-E-S" },
  { time: 21.0, text: "I love those J-I-N-G-L-E bells" },
  { time: 27.0, text: "Jingle bells, jingle bells" },
  { time: 30.0, text: "Jingle all the way" },
  { time: 33.0, text: "Oh, what fun it is to ride" },
  { time: 35.0, text: "In a one-horse open sleigh" },
  { time: 38.0, text: "Jingle bells, jingle bells" },
  { time: 42.0, text: "Jingle all the way" },
  { time: 45.0, text: "Oh, what fun it is to ride" },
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
  { time: 104.0, text: "Oh, those happy J-I-N-G-L-E B-E double L-E-S" },
  { time: 109.0, text: "I love those jingle bells all the way" },
  { time: 114.0, text: "Jingle all the way" },
  { time: 119.0, text: "Merry Christmas!" },
  ];

function setup() {
  createCanvas(800, 500);

  loadImage("background.png")
    .then(img => {
      bgImage = img;
    })
    .catch(error => {
      console.error("Background loading failed:", error);
    });

  fft = new p5.FFT(512, .5);
  music = new Audio("Jingle Bells.mp3");
  music.connect(fft);
  music.loop = true;
  music.volume = 0.5;
}

function draw() {
  if (bgImage) {
    image(bgImage, 0, 0, width, height);
  } else {
    background(20, 40, 70);
  }
  let wave = fft.waveform();
  let spectrum = fft.analyze();
  let amp = getEnergy(spectrum, 20, 150); // might have to change spectrum values (for treble too)
  let treble = getEnergy(spectrum, 300, 3000);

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
      rotate(PI / 3);

      line(0, 0, 0, -f.size);
      line(0, -f.size * 0.55, -f.size * 0.25, -f.size * 0.8);
      line(0, -f.size * 0.55, f.size * 0.25, -f.size * 0.8);
    }

    pop();

    if (f.life <= 0 || f.y > height + 30) {
      flakes.splice(i, 1);
    }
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
      rotation: random(TWO_PI),
      spin: random(-0.04, 0.04),
      life: random(100, 200),
      group: clickGroup,
      c: null
    });
  }
}

function keyPressed() {
  if (key === "m" || key === "M") {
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


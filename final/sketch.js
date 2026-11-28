


let bgImage;
let music;
let flakes = [];
let musicReady = false;

function setup() {
  createCanvas(800, 500);

  loadImage("background.png")
    .then(img => {
      bgImage = img;
    })
    .catch(err => {
      console.error("Background loading failed:", err);
    });

  loadSound("music.mp3")
    .then(sound => {
      music = sound;
      musicReady = true;
      console.log("Music loaded successfully");
    })
    .catch(err => {
      console.error("Music loading failed:", err);
    });
}

function draw() {
  if (bgImage) {
    image(bgImage, 0, 0, width, height);
  } else {
    background(20, 40, 70);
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

    stroke(255, 255, 255, 230);
    strokeWeight(1.5);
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

  for (let i = 0; i < 25; i++) {
    flakes.push({
      x: mouseX,
      y: mouseY,
      vx: random(-2, 2),
      vy: random(-2, 2),
      size: random(5, 12),
      rotation: random(TWO_PI),
      spin: random(-0.04, 0.04),
      life: random(100, 200)
    });
  }
}


async function keyPressed() {
  if (key === "m" || key === "M") {
    if (!musicReady) {
      console.log("Music is still loading");
      return false;
    }

    await userStartAudio();
    await getAudioContext().resume();

    music.setVolume(1);

    if (music.isPlaying()) {
      music.pause();
      console.log("Music paused");
    } else {
      music.loop();
      console.log("Music playing");
    }

    return false;
  }
}

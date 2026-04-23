let clouds = [];
let tinyClouds = [];
let smileBirds = []; 
let iframe;
let closeBtn; 

let assignments = [
  { date: "0303", label: "Week 1", url: "https://nina0106.github.io/0303/" },
  { date: "0310", label: "Week 2", url: "https://nina0106.github.io/0310/" },
  { date: "0317", label: "Week 3", url: "https://nina0106.github.io/0317/" },
  { date: "0324", label: "Week 4", url: "https://nina0106.github.io/0324-1/" },
  { date: "0407", label: "Week 5", url: "https://nina0106.github.io/0407/" }
];

function setup() {
  let canvas = createCanvas(windowWidth, windowHeight);
  canvas.position(0, 0); 
  canvas.style('z-index', '1'); 

  // 1. 建立 iframe
  iframe = createElement('iframe');
  iframe.style('border', '5px solid #fff');
  iframe.style('border-radius', '20px');
  iframe.style('box-shadow', '0 10px 30px rgba(0, 191, 255, 0.3)'); 
  iframe.style('background', '#fff');
  iframe.style('z-index', '5'); 
  iframe.hide();

  // 2. 建立關閉按鈕
  closeBtn = createButton('✖ 關閉視窗');
  closeBtn.style('background', '#FFB6C1'); 
  closeBtn.style('color', '#fff'); 
  closeBtn.style('border', 'none');
  closeBtn.style('border-radius', '20px'); 
  closeBtn.style('font-weight', 'bold');
  closeBtn.style('cursor', 'pointer');
  closeBtn.style('z-index', '100'); 
  closeBtn.hide(); 

  closeBtn.mousePressed(() => {
    iframe.hide();
    closeBtn.hide();
    iframe.attribute('src', ''); 
  });

  // 初始化所有物件與位置
  initializeLayout();
}

// 將所有與比例相關的初始化封裝，方便視窗改變時重用
function initializeLayout() {
  clouds = [];
  tinyClouds = [];
  smileBirds = [];

  // 計算動態基礎尺寸 (以寬度的 1/10 為基準，但不小於 80px)
  let baseUnit = max(width * 0.1, 80);

  for (let i = 0; i < assignments.length; i++) {
    // X軸：平均分佈在 10% 到 90% 的寬度間
    let x = map(i, 0, assignments.length - 1, width * 0.12, width * 0.88);
    // Y軸：高低交錯分佈
    let y = (i % 2 === 0) ? height * 0.28 : height * 0.72;
    // 特殊處理最後一朵，放在中間下方
    if (i === 4) { x = width / 2; y = height * 0.85; }
    
    clouds.push(new CloudIsland(x, y, assignments[i], baseUnit));
  }

  // 根據螢幕大小決定背景裝飾數量
  let decoCount = map(width, 400, 2000, 10, 25);
  for (let i = 0; i < decoCount; i++) tinyClouds.push(new TinyCloud(baseUnit));
  for (let i = 0; i < 8; i++) smileBirds.push(new CuteSmileBird(baseUnit));

  updateIframeSize();
}

function draw() {
  drawSky();
  for (let tc of tinyClouds) { tc.update(); tc.display(); }
  for (let b of smileBirds) { b.update(); b.display(); }
  for (let cloud of clouds) { cloud.update(); cloud.display(); }

  // 提示文字大小也跟隨比例
  fill(70, 130, 180); 
  noStroke();
  textAlign(CENTER);
  textSize(max(width * 0.02, 18)); 
  textStyle(BOLD);
  text("☁️ 點擊雲朵島嶼查看作品 ☁️", width / 2, height * 0.08);
}

function drawSky() {
  for (let i = 0; i <= height; i++) {
    let inter = map(i, 0, height, 0, 1);
    let c = lerpColor(color('#00BFFF'), color('#F0F8FF'), inter); 
    stroke(c);
    line(0, i, width, i);
  }
}

function mousePressed() {
  if (iframe.style('display') === 'none') {
    for (let cloud of clouds) {
      if (cloud.isMouseOver()) {
        iframe.attribute('src', cloud.assignment.url);
        iframe.show();
        closeBtn.show(); 
        break;
      }
    }
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  initializeLayout(); // 重新計算所有物件的比例位置
}

function updateIframeSize() {
  // iframe 大小隨比例縮放
  let w = windowWidth * 0.9;
  let h = windowHeight * 0.82;
  let iframeX = (windowWidth - w) / 2;
  let iframeY = (windowHeight - h) / 2;
  
  iframe.position(iframeX, iframeY);
  iframe.size(w, h);
  
  if (closeBtn) {
    // 按鈕大小也隨比例微調
    let btnPadding = max(width * 0.01, 8);
    closeBtn.style('padding', `${btnPadding}px ${btnPadding * 2}px`);
    closeBtn.position(iframeX + w - 120, iframeY + 15);
    closeBtn.style('display', iframe.style('display')); 
  }
}

// --- 具備比例縮放能力的類別 ---

class CloudIsland {
  constructor(x, y, assignment, baseUnit) {
    this.x = x; this.y = y; this.baseY = y;
    this.assignment = assignment;
    this.angle = random(TWO_PI);
    this.size = baseUnit; // 使用傳入的基準尺寸
  }
  update() { this.y = this.baseY + sin(this.angle) * (this.size * 0.1); this.angle += 0.03; }
  display() {
    push(); translate(this.x, this.y);
    if (this.isMouseOver()) { scale(1.05); cursor(HAND); }
    noStroke(); fill(255, 255, 255, 250);
    // 雲朵島形狀
    ellipse(0, 0, this.size * 1.6, this.size);
    ellipse(-this.size*0.3, -this.size*0.1, this.size * 0.9, this.size * 0.9);
    ellipse(this.size*0.3, -this.size*0.1, this.size * 0.9, this.size * 0.9);
    // 小房子比例
    fill(255, 182, 193); triangle(-this.size*0.1, -this.size*0.25, this.size*0.1, -this.size*0.25, 0, -this.size*0.45);
    fill(255, 255, 240); rect(-this.size*0.08, -this.size*0.25, this.size*0.16, this.size*0.15);
    // 文字比例
    fill(70, 130, 180); textAlign(CENTER); textSize(this.size * 0.16); textStyle(BOLD);
    text(this.assignment.date, 0, this.size * 0.35);
    pop();
  }
  isMouseOver() { return dist(mouseX, mouseY, this.x, this.y) < this.size * 0.7; }
}

class TinyCloud {
  constructor(baseUnit) { 
    this.baseUnit = baseUnit;
    this.reset(); 
    this.y = random(height); 
  }
  reset() {
    this.x = random(width);
    this.y = height + random(50, 200);
    this.speed = random(0.5, 1.2);
    this.size = random(this.baseUnit * 0.3, this.baseUnit * 0.6);
    this.c = color(255, 255, 255, 150);
    this.seed = random(100);
  }
  update() { this.y -= this.speed; if (this.y < -100) this.reset(); }
  display() { noStroke(); fill(this.c); ellipse(this.x, this.y, this.size, this.size * 0.7); }
}

class CuteSmileBird {
  constructor(baseUnit) { 
    this.baseUnit = baseUnit;
    this.reset(); 
  }
  reset() {
    this.dir = random() > 0.5 ? 1 : -1;
    this.pos = createVector(this.dir === 1 ? -100 : width + 100, random(height * 0.15, height * 0.85));
    this.vel = createVector(this.dir * random(2, 4), random(-0.3, 0.3));
    this.size = random(this.baseUnit * 0.3, this.baseUnit * 0.45);
    this.seed = random(1000);
  }
  update() { this.pos.add(this.vel); if (this.pos.x > width + 200 || this.pos.x < -200) this.reset(); }
  display() {
    push(); translate(this.pos.x, this.pos.y);
    if (this.dir === -1) scale(-1, 1);
    let wingAngle = sin(frameCount * 0.15 + this.seed) * PI / 6;
    noStroke(); fill(255);
    // 翅膀
    push(); rotate(-wingAngle); beginShape(); 
    vertex(-this.size*0.2, -this.size*0.1);
    bezierVertex(-this.size*0.5, -this.size*0.5, -this.size*1.2, -this.size*0.2, -this.size*0.9, this.size*0.2);
    bezierVertex(-this.size*0.6, this.size*0.4, -this.size*0.3, this.size*0.2, -this.size*0.2, this.size*0.1);
    endShape(CLOSE); pop();
    // 身體與臉
    fill(255, 245, 150); ellipse(0, 0, this.size * 1.3, this.size * 0.9);
    fill(255, 180, 200); ellipse(this.size * 0.3, this.size * 0.1, this.size * 0.4, this.size * 0.2); 
    fill(255, 100, 150); triangle(this.size*0.6, -2, this.size*0.8, 2, this.size*0.6, 6); 
    stroke(80); strokeWeight(this.size * 0.05); noFill(); 
    arc(this.size * 0.2, -this.size * 0.15, this.size*0.2, this.size*0.15, 0, PI);
    arc(this.size * 0.5, -this.size * 0.15, this.size*0.2, this.size*0.15, 0, PI);
    pop();
  }
}
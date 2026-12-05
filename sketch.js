let model1, model2, model3, model4, model5, model6,model7;
let model_details;
let mods, active = 0;
let bg_img, bg_img_index = 0;
let img_1, img_2, img_3, img_4, img_5;
let examples=[];
let default_font, arabic_font, farsi_font;

// let github_logo;
// let star_logo;
// let repo_stars;

let board1, board2, board3;

let device;

let show_shadow = true;
let show_lines = true;
let dark_mode = true;
let show_labels = true;

const DESIGN_W = 1600;
const DESIGN_H = 900;
let S = 1, OX = 0, OY = 0;

let infoWindow = false;

let model4deactivted = true;
let model4activted = false;

// ---------- BUTTON THEME (shared by every button) ----------
const BUTTON_STYLE = {
  fontFamily: 'RobotoLocal',
  fontUrl: 'fonts/Roboto-Regular.ttf',
  fontWeight: 'normal',
  fontSize: 20,
  borderWidth: 1,
  radius: { tl: 0, tr: 20, br: 0, bl: 20 },
  normal:  { bg: '#20273450', color: '#D3DAD9', border: '#444444' },
  hover:   { bg: '#09154050', color: '#ffffff', border: '#888888' },
  pressed: { bg: '#666666', color: '#ffffff', border: '#aaaaaa' },
  transition: 'background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease',
};

// ---------- BUTTON LAYOUT (design space 1600x900 only) ----------
const CLEAR_BTN = { x: 115, y: 580, w: 300, h: 60, f:20 };

const INFO_BTN = { x: 115, y: 650, w: 300, h: 40, f:20 };

const INFOCLOSE_BTN = { x: 590, y: 750, w: 300, h: 60, f:20 };

let clearBoardButton;
let clear


let infoButton;
let info
let infoClossButton;

let bgButton;
let labelButton;
let lineButton;
let shadowButton;
let githubButton;

const SELECT_STYLE = {
  paddingLeft: 16, 
  arrowSize: 14,
  arrowColor: '%23D3DAD9', 
};
let modelSelect;

let ang=0;

function preload() {
  model_details = loadJSON("models/models_details.json");
  model1 = loadJSON("models/model_1/mnist_model_1.json");
  model2 = loadJSON("models/model_2/mnist_model_2.json");
  model3 = loadJSON("models/model_3/mnist_model_3.json");
  model4 = loadJSON("models/model_4/mnist_model_4.json");
  model5 = loadJSON("models/model_5/mnist_model_5.json");
  model6 = loadJSON("models/model_6/mnist_model_6.json");
  model7 = loadJSON("models/model_7/mnist_model_7.json");

  default_font = loadFont("fonts/Roboto-Regular.ttf");
  arabic_font = loadFont("fonts/NotoNaskhArabic-Regular.ttf");
  farsi_font = loadFont("fonts/Parastoo-Regular.ttf");

  img_1 = loadImage('assets/img_1.jpg');
  img_2 = loadImage('assets/img_2.jpg');
  img_3 = loadImage('assets/img_3.jpg');
  img_4 = loadImage('assets/img_4.jpg');
  img_5 = loadImage('assets/img_5.jpg');
}

function computeScale() {
  S  = min(width / DESIGN_W, height / DESIGN_H);
  OX = (width  - DESIGN_W * S) / 2;
  OY = (height - DESIGN_H * S) / 2;
}

// mouse position in design coordinates
function mx() { return (mouseX - OX) / S; }
function my() { return (mouseY - OY) / S; }

async function setup() {

  loadButtonFont();

  const canvas = createCanvas(windowWidth, windowHeight);
  pixelDensity(window.devicePixelRatio || 1);
  computeScale();
  textFont(default_font);
  angleMode(DEGREES);
  frameRate(30);

  // other options (rows, cols, cellSize, brushSize, colors...) use class defaults
  let bSz = 2;
  let bSp = 2;
  board1 = new DrawingBoard({ x: 100, y: 240, size: 330, brush: 15});
  board2 = new DrawingBoard({ x: 100, y: 100 });
  board3 = new DrawingBoard({ x: 100, y: 550 });

  bg_img = [img_4, img_5, img_1, img_2, img_3, "#222222", 0];
  mods = [new Model_1(model1), new Model_2(model2), new Model_3(model3), new Model_4(model4), new Model_5(model5),new Model_6(model6),new Model_7(model7)];

  for(let i=0;i<mods.length;i++){
    let exp_img = await loadImage(`/assets/examples/example_${i+1}.png`);
    examples.push(exp_img);
  }

  // github_logo = await loadImage("/assets/icons/brand-github.png");
  // star_logo = await loadImage("/assets/icons/star.png");
  // repo_stars = await getStars();

  // defined in your index.html; guarded so a missing function doesn't crash setup()
  if (typeof hideLoadingScreen === "function") hideLoadingScreen();

  device = detectDevice();

  bgButton = createDesignButton('Change Background', {x: 100, y: 10, w: 200, h: 30, f:15}, changeBackground);
  labelButton = createDesignButton('Hide Labels', {x: 300 + 10, y: 10, w: 200, h: 30, f:15}, showLabels);


  if(device == "computer"){
    lineButton = createDesignButton('Hide Network Connections', {x: 500 + 20, y: 10, w: 200, h: 30, f:15}, showConnections);
    shadowButton = createDesignButton('Hide Shadows', {x: 700 + 30, y: 10, w: 200, h: 30, f:15}, showShadow);
  }else{
    show_shadow = false;
    show_lines = false;
    lineButton = createDesignButton('Show Network Connections', {x: 500 + 20, y: 10, w: 200, h: 30, f:15}, showConnections);
    shadowButton = createDesignButton('Show Shadows', {x: 700 + 30, y: 10, w: 200, h: 30, f:15}, showShadow);
  }

  githubButton = createDesignButton('GitHub Repo', {x: 900 + 40, y: 10, w: 200, h: 30, f:15}, gitHubReop);
  

  clear = createDesignButton('Clear Board', CLEAR_BTN, clearAllBoards);
  clearBoardButton = clear.el;
  info = createDesignButton('Model Information', INFO_BTN, showInfoWindo);
  infoButton = info.el;

  const infoclose = createDesignButton('Close', INFOCLOSE_BTN, showInfoWindo);
  infoCloseButton = infoclose.el;
  infoCloseButton.style('display','none');

  modelSelect = createDesignSelect(
  [1, 2, 3, 4, 5, 6, 7].map(n => ({ label: 'Model ' + n, value: n - 1 })),
  { x: 115, y: 700, w: 300, h: 40, f:20 },
  v => { active = int(v); }
  );

  positionUI();

  

}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  computeScale();
  positionUI();
}



function draw() {
  background(bg_img[bg_img_index]);

  translate(OX, OY);
  scale(S);

  push();
  rectMode(CENTER);
  rotate(0);
  stroke(50);
  strokeWeight(1.5);



  if(show_shadow){
    drawingContext.shadowBlur = 10;
    drawingContext.shadowColor = color(10);
    drawingContext.shadowOffsetX = 20*sin(120);
    drawingContext.shadowOffsetY = 20*cos(120);
  }
  fill("#21212160");
  
  rect(810+10*cos(ang),440+5*sin(ang),1450,780,40,0,40,0)

  rect(790+10*sin(ang+45),460+5*cos(ang),1450,780,40,0,40,0)

  rect(770,480+5*cos(ang+45),1450,780,40,0,40,0)

  rect(1370+5*cos(ang),130+5*sin(ang+65),200,40,40,0,40,0)

  ang += 2;
  pop();

  // push();
  // image(github_logo,1280+5*cos(ang),115+5*sin(ang+65),30,30);
  // fill("#D3DAD9");
  // textSize(20);
  // text("Star",1320+5*cos(ang),137+5*sin(ang+65))
  // image(star_logo,1390+5*cos(ang),117+5*sin(ang+65),25,25);
  // text(repo_stars,1420+5*cos(ang),137+5*sin(ang+65))
  // pop();

  if (active === 4) {
    if(model4deactivted){
      clear.rect.x = 90;
      clear.rect.y = 390;

      info.rect.x = 90;
      info.rect.y = 455;

      modelSelect.rect.x = 90;
      modelSelect.rect.y = 500;
      positionUI();
    }
    mods[active].draw(board2.getInputVector(), board3.getInputVector(), board2.getCellPositions(), board3.getCellPositions(), show_shadow, show_lines,show_labels);
    board2.draw();
    board3.draw();
    model4deactivted = false;
    model4activted = true;
  } else {
    if(model4activted){
      clear.rect.x = 115;
      clear.rect.y = 580;

      info.rect.x = 115;
      info.rect.y = 650;

      modelSelect.rect.x = 115;
      modelSelect.rect.y = 700;
      positionUI();
    }

    if (active === 5) mods[5].raw = board1.getRawArray();
    if (active === 6) mods[6].raw = board1.getRawArray();
    mods[active].draw(board1.getInputVector(), board1.getCellPositions(), show_shadow, show_lines, show_labels);
    board1.draw();
    model4deactivted = true;
    model4activted = false;
  }

  push();
  if(infoWindow){
    push();
    rectMode(CENTER);
    stroke(50);
    strokeWeight(1.5);

    drawingContext.shadowBlur = 10;
    drawingContext.shadowColor = color(5);
    drawingContext.shadowOffsetX = 10*sin(120);
    drawingContext.shadowOffsetY = 10*cos(120);
    fill("#212121FF");
    rect(770,480,1250,700,40,0,40,0);
    pop();

    push();
    fill("#D3DAD9");
    textAlign(CENTER,CENTER);
    textSize(25);
    text(model_details.models[active]["name"],770,150);

    let model_detail = `Framework:  ${model_details.models[active]["framework"]}
        \nType:  ${model_details.models[active]["type"]}
        \nOptimizer:  ${model_details.models[active]["optimizer"]}
        \nLoss Function:  ${model_details.models[active]["loss_function"]}
        \nParameters:  ${model_details.models[active]["parameters"]}
        \nEpochs:  ${model_details.models[active]["epochs"]}
        \nAccuracy:  ${model_details.models[active]["accuracy"]}%`

    textSize(15);
    textAlign(LEFT,CENTER);
    if(active===6){
      let class_detail = `
        \nClasses:  ${model_details.models[active]["classes"].slice(0, 8)}
        \n${model_details.models[active]["classes"].slice(9, 20)}`

      text(model_detail + class_detail,770/4,480);
    }else{
      text(model_detail,770/4,480);
    }    
    pop();

    push();
    drawingContext.shadowBlur = 10;
    drawingContext.shadowColor = color(5);
    drawingContext.shadowOffsetX = 10*sin(120);
    drawingContext.shadowOffsetY = 10*cos(120);
    stroke(50);
    strokeWeight(2);
    line(770/1.2,300,770/1.2,690);
    pop();

    push();
    drawingContext.shadowBlur = 10;
    drawingContext.shadowColor = color(10);
    drawingContext.shadowOffsetX = 10*sin(120);
    drawingContext.shadowOffsetY = 10*cos(120);
    image(examples[active],700,310,650,350);
    pop();
    
  }
  pop();
}



// ---------- shared pointer logic (design coordinates) ----------
function activeBoards() {
  return active === 4 ? [board2, board3] : [board1];
}

function pointerDown(x, y) {
  activeBoards().forEach(b => b.mousePressed(x, y));
}

function pointerMove(x, y) {
  activeBoards().forEach(b => b.mouseDragged(x, y));
}

function pointerUp() {
  activeBoards().forEach(b => b.mouseReleased());
}

// true if the event hit a DOM control (button/select) instead of the canvas
function isUIEvent(event) {
  const t = event && event.target && event.target.tagName;
  return t === 'BUTTON' || t === 'SELECT' || t === 'OPTION';
}

// touch position (canvas pixels) -> design coordinates
function tx(t) { return (t.x - OX) / S; }
function ty(t) { return (t.y - OY) / S; }

// ---------- mouse ----------
function mousePressed(event) {
  if (isUIEvent(event)) return;
  pointerDown(mx(), my());
}

function mouseDragged() {
  pointerMove(mx(), my());
  return false;
}

function mouseReleased() {
  pointerUp();
}

// ---------- touch ----------
function touchStarted(event) {
  if (isUIEvent(event)) return true;      // let buttons and the select work
  if (touches.length !== 1) return false; // ignore multi-finger gestures
  pointerDown(tx(touches[0]), ty(touches[0]));
  return false;                           // block scroll/zoom and synthetic mouse events
}

function touchMoved(event) {
  if (isUIEvent(event)) return true;
  if (touches.length < 1) return false;
  pointerMove(tx(touches[0]), ty(touches[0]));
  return false;
}

function touchEnded(event) {
  if (isUIEvent(event)) return true;
  pointerUp();
  return false;
}

function clearAllBoards() {
    board1.clear();
    board2.clear();
    board3.clear();
}

function loadButtonFont() {
  const font = new FontFace(
    BUTTON_STYLE.fontFamily,
    `url(${BUTTON_STYLE.fontUrl})`,
    { weight: '400' }
  );
  font.load().then(f => document.fonts.add(f)).catch(console.error);
}

function showInfoWindo() {
  getStars();
  infoWindow = !infoWindow;

  if(infoWindow){
    infoButton.style('display','none');
    clearBoardButton.style('display','none');
    infoCloseButton.style('display','block');
    modelSelect.el.style('display','none');
  }else{
    infoButton.style('display','block');
    clearBoardButton.style('display','block');
    infoCloseButton.style('display','none');
    modelSelect.el.style('display','block');
  }

}

function changeBackground(){
  bg_img_index = (bg_img_index + 1) % bg_img.length;
}

function showLabels(){
  show_labels = !show_labels;
  if(show_labels){
    labelButton.el.html("Hide Labels");
  }else{
    labelButton.el.html("Show Labels");
  }
}

function showConnections(){
  show_lines = !show_lines;
  if(show_lines){
    lineButton.el.html("Hide Network Connections");
  }else{
    lineButton.el.html("Show Network Connections");
  }
}

function showShadow(){
  show_shadow = !show_shadow;
  if(show_shadow){
    shadowButton.el.html("Hide Shadows");
  }else{
    shadowButton.el.html("Show Shadows");
  }
}

function gitHubReop(){
  window.open("https://github.com/MuhammadEssa2002/neural_canvas", "_blank");
}

function keyPressed() {
  const k = key.toLowerCase();
  if (k === "c") {
    clearAllBoards();
  }
  if (k === "s") showShadow();
  if (k === "l") showConnections();
  if (k === "n") showLabels();
  if (k === "f") changeBackground();
  if (k === "i") showInfoWindo();
  if ("1234567".includes(k) && k !== "") {
    active = int(k) - 1;
    modelSelect.el.selected(String(active));
  }
}

function detectDevice() {

    const isTouch = (
        navigator.maxTouchPoints > 0 ||
        window.matchMedia("(pointer: coarse)").matches
    );

    const screenWidth = window.innerWidth;

    let device;

    if (isTouch && screenWidth < 768) {
        device = "phone";
    }
    else if (isTouch && screenWidth < 1024) {
        device = "tablet";
    }
    else {
        device = "computer";
    }

    return device;
}


// async function getStars() {
//     const response = await fetch(
//         "https://api.github.com/repos/MuhammadEssa2002/neural_canvas"
//     );

//     const data = await response.json();

//     return data.stargazers_count;
// }

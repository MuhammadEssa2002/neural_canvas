let model1, model2, model3, model4, model5, model6,model7,model8_1,model8_2;
let model_details;
let mods, active = 0;
let bg_img, bg_img_index = 0;
let img_1, img_2, img_3, img_4, img_5;
let examples=[];
let default_font, arabic_font, farsi_font;

let github_logo;
let star_logo;
let repo_stars = 140;

let board_config

let device;

const DESIGN_W = 1600;
const DESIGN_H = 900;
let S = 1, OX = 0, OY = 0;

let infoWindow = false;

let model4deactivted = true;
let model4activted = false;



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

let themeSelect;

let ang=0;

let config;
let theme = [];

function preload() {
  model_details = loadJSON("models/models_details.json");
  model1 = loadJSON("models/model_1/mnist_model_1.json");
  model2 = loadJSON("models/model_2/mnist_model_2.json");
  model3 = loadJSON("models/model_3/mnist_model_3.json");
  model4 = loadJSON("models/model_4/mnist_model_4.json");
  model5 = loadJSON("models/model_5/mnist_model_5.json");
  model6 = loadJSON("models/model_6/mnist_model_6.json");
  model7 = loadJSON("models/model_7/mnist_model_7.json");
  model8_1 = loadJSON("models/model_8/mnist_model_8_1.json");
  model8_2 = loadJSON("models/model_8/mnist_model_8_2.json");

  config = loadJSON("themes/theme_0.json");
  board_config = loadJSON("drawingboard/board_config.json")

  for(let i=0;i<7;i++){
    theme.push(loadJSON(`themes/theme_${i}.json`));
  }

  default_font = loadFont("fonts/Roboto-Regular.ttf");
  arabic_font = loadFont("fonts/NotoNaskhArabic-Regular.ttf");
  farsi_font = loadFont("fonts/Parastoo-Regular.ttf");

  img_1 = loadImage('assets/wallpapers/img_1.jpg');
  img_2 = loadImage('assets/wallpapers/img_2.jpg');
  img_3 = loadImage('assets/wallpapers/img_3.jpg');
  img_4 = loadImage('assets/wallpapers/img_4.jpg');
  img_5 = loadImage('assets/wallpapers/img_5.jpg');

  for(let i=0;i<8;i++){
    let exp_img = loadImage(`assets/examples/example_${i+1}.png`);
    examples.push(exp_img);
  }

  github_logo = loadImage("assets/icons/brand-github.png");
  star_logo = loadImage("assets/icons/star.png");
}

// ---------- BUTTON THEME (shared by every button) ----------
let BUTTON_STYLE = {
  fontFamily: 'RobotoLocal',
  fontUrl: 'fonts/Roboto-Regular.ttf',
  fontWeight: 'normal',
  fontSize: 20,
  borderWidth: 1,
  radius: { tl: 0, tr: 20, br: 0, bl: 20 },
  normal:  { bg: "#20273450", color: '#D3DAD9', border: '#444444' },
  hover:   { bg: '#09154050', color: '#ffffff', border: '#888888' },
  pressed: { bg: '#666666', color: '#ffffff', border: '#aaaaaa' },
  transition: 'background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease',
};


function computeScale() {
  S  = min(width / DESIGN_W, height / DESIGN_H);
  OX = (width  - DESIGN_W * S) / 2;
  OY = (height - DESIGN_H * S) / 2;
}

// mouse position in design coordinates
function mx() { return (mouseX - OX) / S; }
function my() { return (mouseY - OY) / S; }

let show_shadow = true;
let show_lines = true;
let show_labels = true;

function setup() {

  loadButtonFont();

  const canvas = createCanvas(windowWidth, windowHeight);
  pixelDensity(window.devicePixelRatio || 1);
  computeScale();
  textFont(default_font);
  angleMode(DEGREES);
  frameRate(config.frame_rate);

  BUTTON_STYLE.normal = { bg: config.buttons.color, color:config.buttons.text_color, border: config.buttons.stroke_color };
  BUTTON_STYLE.hover = { bg: config.buttons.hover_color, color:config.buttons.hover_text_color, border: config.buttons.hover_stroke_color };
  BUTTON_STYLE.pressed = { bg: config.buttons.pressed_color, color:config.buttons.pressed_text_color, border: config.buttons.pressed_stroke_color };
  BUTTON_STYLE.borderWidth = config.buttons.stroke_size;

  // other options (rows, cols, cellSize, brushSize, colors...) use class defaults
  let bSz = 2;
  let bSp = 2;

  bg_img = [img_1, img_2, img_3, img_4, img_5, "#222222", 0];
  mods = [new Model_1(model1), new Model_2(model2), new Model_3(model3), new Model_4(model4), new Model_5(model5),new Model_6(model6),new Model_7(model7),new Model_8(model8_1,model8_2)];

  // defined in your index.html; guarded so a missing function doesn't crash setup()
  if (typeof hideLoadingScreen === "function") hideLoadingScreen();

  device = detectDevice();

  bgButton = createDesignButton('Change Background', {x: 100, y: 10, w: 200, h: 30, f:15}, changeBackground);
  if(config.labels.show_labels){
    show_labels = config.labels.show_labels
    labelButton = createDesignButton('Hide Labels', {x: 300 + 10, y: 10, w: 200, h: 30, f:15}, showLabels);
  }else{
    show_labels = config.labels.show_labels
    labelButton = createDesignButton('Show Labels', {x: 300 + 10, y: 10, w: 200, h: 30, f:15}, showLabels);
  }
  


  if(device == "computer"){
    if(!config.shadow.default_shadow){
      show_shadow = config.shadow.default_shadow;
      shadowButton = createDesignButton('Show Shadows', {x: 700 + 30, y: 10, w: 200, h: 30, f:15}, showShadow);
    }else{
      shadowButton = createDesignButton('Hide Shadows', {x: 700 + 30, y: 10, w: 200, h: 30, f:15}, showShadow);
    }
    lineButton = createDesignButton('Hide Network Connections', {x: 500 + 20, y: 10, w: 200, h: 30, f:15}, showConnections);
  }else{
    show_shadow = false;
    show_lines = false;
    lineButton = createDesignButton('Show Network Connections', {x: 500 + 20, y: 10, w: 200, h: 30, f:15}, showConnections);
    shadowButton = createDesignButton('Show Shadows', {x: 700 + 30, y: 10, w: 200, h: 30, f:15}, showShadow);
  }

  githubButton = createDesignButton('GitHub Repo', {x: 900 + 40, y: 10, w: 200, h: 30, f:15}, gitHubReop);

  model_8_conv_1_button = createDesignButton('1st Conv Layer', {x: 500, y: 200, w: 100, h: 100, f:20}, () => model_8_conv_1_activate(0,0));
  model_8_conv_1_1_button = createDesignButton('2nd Conv Layer', {x: 670, y: 200, w: 100, h: 100, f:20}, () => model_8_conv_1_activate(0,1));
  model_8_dense_1_button = createDesignButton('Dense Layer', {x: 850, y: 200, w: 100, h: 100, f:20}, () => model_8_conv_1_activate(0,2));
  
  model_8_conv_2_button = createDesignButton('1st Conv Layer', {x: 500, y: 420, w: 100, h: 100, f:20}, () => model_8_conv_1_activate(1,0));
  model_8_conv_2_1_button = createDesignButton('2nd Conv Layer', {x: 630, y: 540, w: 100, h: 100, f:20}, () => model_8_conv_1_activate(1,1));
  model_8_dense_2_button = createDesignButton('Dense Layer', {x: 800, y: 540, w: 100, h: 100, f:20}, () => model_8_conv_1_activate(1,2));
  
  model_8_conv_3_button = createDesignButton('1st Conv Layer', {x: 500, y: 700, w: 100, h: 100, f:20}, () => model_8_conv_1_activate(2,0));
  model_8_conv_3_1_button = createDesignButton('2nd Conv Layer', {x: 670, y: 700, w: 100, h: 100, f:20}, () => model_8_conv_1_activate(2,1));
  model_8_dense_3_button = createDesignButton('Dense Layer', {x: 850, y: 700, w: 100, h: 100, f:20}, () => model_8_conv_1_activate(2,2));
  
  model_8_conv_close_button = createDesignButton('Close', {x: 570, y: 830, w: 150, h: 40, f:20}, model_8_conv_1_inactivate);
  model_8_conv_close_button.el.style('display','none');
  

  clear = createDesignButton('Clear Board', CLEAR_BTN, clearBoard);
  clearBoardButton = clear.el;
  info = createDesignButton('Model Information', INFO_BTN, showInfoWindo);
  infoButton = info.el;

  const infoclose = createDesignButton('Close', INFOCLOSE_BTN, showInfoWindo);
  infoCloseButton = infoclose.el;
  infoCloseButton.style('display','none');

  modelSelect = createDesignSelect(
  [1, 2, 3, 4, 5, 6, 7, 8].map(n => ({ label: 'Model ' + n, value: n - 1 })),
  { x: 115, y: 700, w: 300, h: 40, f:20 },
  v => { active = int(v); }
  );

  themeSelect = createDesignSelect(
  [{label:"Default Theme",value:0},{label:"Rose Theme",value:1},{label:"BlackGold Theme",value:2},{label:"Cyberpunk Theme",value:3},{label:"Nature Theme",value:4},
    {label:"Light Theme",value:5},{label:"Minimal Light",value:6}],
  { x: 1100 + 50, y: 10, w: 200, h: 30, f:15 },
  v => { changeTheme(v); }
  );

  positionUI();

  

}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  computeScale();
  positionUI();
}



function draw() {
  if(config.color_backgroud.activate){
    background(config.color_backgroud.color);
  }else{
    background(bg_img[bg_img_index]);
  }
  

  translate(OX, OY);
  scale(S);

  push();
  rectMode(CENTER);

  if(config.backdrop_panels.show_panels){

    stroke(config.backdrop_panels.stroke_color);
    strokeWeight(config.backdrop_panels.stroke_size);
    shadow(config.backdrop_panels.shadow_blur,
    config.backdrop_panels.shadow_color,
    config.backdrop_panels.shadow_x_offset,
    config.backdrop_panels.shadow_y_offset,
    show_shadow);

    fill(config.backdrop_panels.panels_color);

    rect(810+10*cos(ang),440+5*sin(ang),1450,780,40,0,40,0);

    rect(790+10*sin(ang+45),460+5*cos(ang),1450,780,40,0,40,0);

    rect(770,480+5*cos(ang+45),1450,780,40,0,40,0);
  }
  pop();

  ang += config.panel_animation_speed;

  model_8_buttons();
  if (active === 4) {
    clear.rect.x = 90;
    clear.rect.y = 390;

    info.rect.x = 90;
    info.rect.y = 455;

    modelSelect.rect.x = 90;
    modelSelect.rect.y = 500;
    positionUI();
  }else if (active === 7) {
    info.rect.x = 1100;
    info.rect.y = 210+450;

    modelSelect.rect.x = 1100;
    modelSelect.rect.y = 260+450;

    if(!(mods[active].active_conv)){
      clear.rect.x = 1100;
      clear.rect.y = 140+450;

      clear.rect.h = 60;
      clear.rect.w = 300;
    }else{
      clear.rect.x = 730;
      clear.rect.y = 830;

      clear.rect.h = 40;
      clear.rect.w = 150;
    }

    positionUI();
  }else {
    clear.rect.x = 115;
    clear.rect.y = 580;

    info.rect.x = 115;
    info.rect.y = 650;

    modelSelect.rect.x = 115;
    modelSelect.rect.y = 700;
    positionUI();
  }
  mods[active].draw(show_shadow, show_lines, show_labels);

  // Information Window
  push();
  if(infoWindow){
    push();
    rectMode(CENTER);
    stroke(config.info_window.stroke_color);
    strokeWeight(config.info_window.stroke_size);

    shadow(config.shadow.blur, config.shadow.color, config.shadow.x_offset, config.shadow.y_offset, true);

    fill(config.info_window.color);
    rect(770,480,1250,700,40,0,40,0);
    pop();

    push();
    fill(config.info_window.text_color);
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
    shadow(config.shadow.blur, config.shadow.color, config.shadow.x_offset, config.shadow.y_offset, true);
    stroke(config.info_window.line_color);
    strokeWeight(2);
    line(770/1.2,300,770/1.2,690);
    pop();

    push();
    shadow(config.shadow.blur, config.shadow.color, config.shadow.x_offset, config.shadow.y_offset, true);
    image(examples[active],700,310,650,350);
    pop();
    
  }
  pop();
  
  push();
  rectMode(CENTER);
  if(config.github_star_panel.show_panels){

    stroke(config.github_star_panel.stroke_color);
    strokeWeight(config.github_star_panel.stroke_size);
    shadow(config.github_star_panel.shadow_blur,
    config.github_star_panel.shadow_color,
    config.github_star_panel.shadow_x_offset,
    config.github_star_panel.shadow_y_offset,
    show_shadow);

    fill(config.github_star_panel.panels_color);

    rect(1370+5*cos(ang),130+700+5*sin(ang+65),200,40,40,0,40,0)
    image(github_logo,1280+5*cos(ang),115+700+5*sin(ang+65),30,30);
    fill(config.github_star_panel.text_color);
    noStroke();
    textSize(20);
    text("Star",1320+5*cos(ang),137+700+5*sin(ang+65))
    image(star_logo,1390+5*cos(ang),117+700+5*sin(ang+65),25,25);
    text(repo_stars,1420+5*cos(ang),137+700+5*sin(ang+65))

  }
  pop();
}



// ---------- shared pointer logic (design coordinates) ----------
function activeBoards() {
  if(active === 4){
    return [mods[active].board_1, mods[active].board_2];
  }else if(active === 7){
    return [mods[active].board_1,mods[active].board_2,mods[active].board_3];
  }else {
    return [mods[active].board];
  }
  // return active === 4 ? [mods[active].board_1, mods[active].board_2] : [mods[active].board];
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

function clearBoard() {
    if(active === 4){
      mods[active].board_1.clear();
      mods[active].board_2.clear();

    }else if(active === 7){
      if(mods[active].active_conv){
        mods[active].boards[mods[active].current_active_conv].clear();
      }else{
        mods[active].board_1.clear();
        mods[active].board_2.clear();
        mods[active].board_3.clear();
      }
    }else{
      mods[active].board.clear();
    }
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

function changeTheme(value){
  config = theme[value];
  BUTTON_STYLE.normal = { bg: config.buttons.color, color:config.buttons.text_color, border: config.buttons.stroke_color };
  BUTTON_STYLE.hover = { bg: config.buttons.hover_color, color:config.buttons.hover_text_color, border: config.buttons.hover_stroke_color };
  BUTTON_STYLE.pressed = { bg: config.buttons.pressed_color, color:config.buttons.pressed_text_color, border: config.buttons.pressed_stroke_color };
  BUTTON_STYLE.borderWidth = config.buttons.stroke_size;
  if(value<5){
    bg_img_index = value;
  }
  positionUI();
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
    clearBoard();
  }
  if (k === "s") showShadow();
  if (k === "l") showConnections();
  if (k === "n") showLabels();
  if (k === "f") changeBackground();
  if (k === "i") showInfoWindo();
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
let model_8_conv_1_button;
let model_8_conv_1_1_button;
let model_8_dense_1_button;

let model_8_conv_2_button;
let model_8_conv_2_1_button;
let model_8_dense_2_button;

let model_8_conv_3_button;
let model_8_conv_3_1_button;
let model_8_dense_3_button;

let model_8_conv_4_button;
let model_8_dense_4_button;

let model_8_conv_close_button;


function model_8_buttons(){
  if(active === 7 && !(infoWindow)){
    if(!(mods[active].active_conv)){
      model_8_conv_1_button.el.style('display','block');
      model_8_conv_1_1_button.el.style('display','block');
      model_8_dense_1_button.el.style('display','block');

      model_8_conv_2_button.el.style('display','block');
      model_8_conv_2_1_button.el.style('display','block');
      model_8_dense_2_button.el.style('display','block');

      model_8_conv_3_button.el.style('display','block');
      model_8_conv_3_1_button.el.style('display','block');
      model_8_dense_3_button.el.style('display','block');

    }
  }else{
    model_8_conv_1_button.el.style('display','none');
    model_8_conv_1_1_button.el.style('display','none');
    model_8_dense_1_button.el.style('display','none');

    model_8_conv_2_button.el.style('display','none');
    model_8_conv_2_1_button.el.style('display','none');
    model_8_dense_2_button.el.style('display','none');

    model_8_conv_3_button.el.style('display','none');
    model_8_conv_3_1_button.el.style('display','none');
    model_8_dense_3_button.el.style('display','none');
  }
}

function model_8_conv_1_activate(select_conv,number_conv){
  mods[active].active_conv = true;
  mods[active].current_active_conv = select_conv;
  mods[active].current_active_conv_number = number_conv;
  model_8_conv_1_button.el.style('display','none');
  model_8_conv_1_1_button.el.style('display','none');
  model_8_dense_1_button.el.style('display','none');

  model_8_conv_2_button.el.style('display','none');
  model_8_conv_2_1_button.el.style('display','none');
  model_8_dense_2_button.el.style('display','none');

  model_8_conv_3_button.el.style('display','none');
  model_8_conv_3_1_button.el.style('display','none');
  model_8_dense_3_button.el.style('display','none');

  infoButton.style('display','none');
  modelSelect.el.style('display','none');

  model_8_conv_close_button.el.style('display','block');
}


function model_8_conv_1_inactivate(){
  mods[active].active_conv = false;
  model_8_conv_close_button.el.style('display','none');

  infoButton.style('display','block');
  clearBoardButton.style('display','block');
  modelSelect.el.style('display','block');
}




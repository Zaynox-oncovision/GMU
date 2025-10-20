// Replace this with your Teachable Machine model link
const URL = "https://teachablemachine.withgoogle.com/models/[...]";  

let model, webcam, labelContainer, maxPredictions;

async function init() {
  const modelURL = URL + "model.json";
  const metadataURL = URL + "metadata.json";

  model = await tmImage.load(modelURL, metadataURL);
  maxPredictions = model.getTotalClasses();

  const flip = true;
  webcam = new tmImage.Webcam(300, 300, flip);
  await webcam.setup();
  await webcam.play();
  window.requestAnimationFrame(loop);

  document.getElementById("webcam-container").appendChild(webcam.canvas);
  labelContainer = document.getElementById("label-container");
  for (let i = 0; i < maxPredictions; i++) {
    labelContainer.appendChild(document.createElement("div"));
  }
}

async function loop() {
  webcam.update();
  await predict();
  window.requestAnimationFrame(loop);
}

async function predict() {
  const prediction = await model.predict(webcam.canvas);
  prediction.sort((a, b) => b.probability - a.probability);

  const topPrediction = prediction[0];
  const label = topPrediction.className;
  const confidence = (topPrediction.probability * 100).toFixed(1);

  labelContainer.childNodes[0].innerHTML = `${label} (${confidence}%)`;

  // Update confidence bar
  document.getElementById("bar").style.width = `${confidence}%`;

  // Speak result with personality
  if (confidence > 80) {
    speak(`I think this is ${label}`, confidence);
  }
}

function speak(text, confidence = 100) {
  const utter = new SpeechSynthesisUtterance(text);
  utter.rate = confidence > 90 ? 0.9 : 1.2;
  utter.pitch = confidence > 90 ? 0.8 : 1.4;
  utter.volume = 1;
  speechSynthesis.speak(utter);
}

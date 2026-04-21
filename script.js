// Get HTML elements
var videoElement = document.getElementById('webcam');
var canvasElement = document.getElementById('canvas');
var canvasCtx = canvasElement.getContext('2d');
var resultText = document.getElementById('result');
var checkbox = document.getElementById("myCheckbox") || { checked: false };

// -------- NEW FUNCTION #1 --------
// Decide which operation to use
function getOperator() {
    return checkbox.checked ? "*" : "+";
}

// -------- NEW FUNCTION #2 --------
// Perform calculation
function calculateResult(a, b, operator) {
    if (operator === "*") return a * b;
    return a + b;
}

// -------- NEW FUNCTION #3 --------
// Format output text nicely
function formatOutput(left, right, operator, total) {
    return left + " " + operator + " " + right + " = " + total;
}

// Finger counting (same as yours)
function countFingers(landmarks, handLabel) {
    var count = 0;
    var tips = [8, 12, 16, 20];
    var base = [6, 10, 14, 18];

    if (handLabel === "Right") {
        if (landmarks[4].x < landmarks[3].x) count++;
    } else {
        if (landmarks[4].x > landmarks[3].x) count++;
    }

    for (var i = 0; i < tips.length; i++) {
        if (landmarks[tips[i]].y < landmarks[base[i]].y) {
            count++;
        }
    }
    return count;
}

// MediaPipe setup
var hands = new Hands({
    locateFile: file => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
});

hands.setOptions({
    maxNumHands: 2,
    modelComplexity: 1,
    minDetectionConfidence: 0.7,
    minTrackingConfidence: 0.7
});

// Process results
hands.onResults(function (results) {
    canvasCtx.save();
    canvasCtx.clearRect(0, 0, canvasElement.width, canvasElement.height);
    canvasCtx.drawImage(results.image, 0, 0, canvasElement.width, canvasElement.height);

    var leftCount = 0;
    var rightCount = 0;
    var outputText = "";

    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
        for (var i = 0; i < results.multiHandLandmarks.length; i++) {
            var landmarks = results.multiHandLandmarks[i];
            var handedness = results.multiHandedness[i].label;

            var fingerCount = countFingers(landmarks, handedness);

            if (handedness === "Left") leftCount = fingerCount;
            if (handedness === "Right") rightCount = fingerCount;

            outputText += handedness + ": " + fingerCount + "\n";
        }

        // Use new functions
        var operator = getOperator();
        var total = calculateResult(leftCount, rightCount, operator);

        outputText += "\n" + formatOutput(leftCount, rightCount, operator, total);

    } else {
        outputText = "No hand detected";
    }

    resultText.innerText = outputText;
    canvasCtx.restore();
});

// Camera setup
var camera = new Camera(videoElement, {
    onFrame: async () => await hands.send({ image: videoElement }),
    width: 640,
    height: 480
});

camera.start();
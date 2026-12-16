const scaleBtns = [];
const scaleBtnNames = ["HIGH QUALITY", "MEDIUM QUALITY", "LOW QUALITY"];
const scaleQualities = [1, 0.75, 0.5];

const createScaleMenu = () => {
	for (let i = 0; i < 3; i++) {
		scaleBtns[i] = createButton(scaleBtnNames[i], SCREEN_WIDTH / 2 + (i - 1) * 300, SCREEN_HEIGHT / 2, 200, 200, false);
		scaleBtns[i].addEventListener("click", () => {
			destroyButtons(...scaleBtns);
	
			setCanvasDimensions(scaleQualities[i]);
			setAllCanvas();

			createDinoOverviewRoom();
		});
	}	
}

const createDinoOverviewRoom = async() => {
	await document.fonts.load("250px Bravura");

	document.documentElement.style.backgroundColor = BACKGROUND_COLOR;
	document.body.style.backgroundColor = BACKGROUND_COLOR;

	mainCtx.fillStyle = "#000000";
	mainCtx.font = SCALE * 250 + "px Bravura";
	mainCtx.fillText("\ue050", WIDTH * 0.1, HEIGHT * 0.78);

	const lineSpacing = HEIGHT * 0.12;
	for (let i = 0; i < 5; i++)	mainCtx.fillRect(0, HEIGHT * 0.9 - lineSpacing * i, WIDTH, 5);

	const dinoW = WIDTH * 0.5;
	mainCtx.drawImage(dinoOverviewImg, WIDTH * 0.5, HEIGHT * 0.15, dinoW, dinoW * 478 / 522);

	mainCtx.fillStyle = "#ffff33";
	mainCtx.font = 100 * SCALE + "px Arial";
	mainCtx.fillText("DINO NOTEN LESEN", WIDTH * 0.5, HEIGHT * 0.15);

	const btns = [];
	const btnX = SCREEN_WIDTH * 0.3;
	const btnY = SCREEN_HEIGHT * 0.27;
	const btnW = SCREEN_WIDTH * 0.1;
	const spacing = SCREEN_HEIGHT * 0.2;
	let i = 0;
	
	btns.push(new GuiButton("ABENTEUER", btnX, btnY + i++ * spacing, btnW * 2, btnW, document.body, NORMAL_BUTTON_IMAGE_COORDS, 0.9));
	btns.push(new GuiButton("TRAINING", btnX, btnY + i++ * spacing, btnW * 2, btnW, document.body, NORMAL_BUTTON_IMAGE_COORDS, 0.9));
	btns.push(new GuiButton("WIE\nFUNKTIONIERT", btnX, btnY + i++ * spacing, btnW * 2, btnW, document.body, NORMAL_BUTTON_IMAGE_COORDS, 0.7));
	btns.push(new GuiButton("", btnX, btnY + i++ * spacing, btnW, btnW, document.body, SETTING_BUTTON_IMAGE_COORDS));

	btns[0].addEventListener("click", () => {
		GuiButton.destroy(...btns);
		mainCtx.clearRect(0, 0, WIDTH, HEIGHT);

		createArcadiaMenu();
	});

	btns[1].addEventListener("click", () => {
		GuiButton.destroy(...btns);
		mainCtx.clearRect(0, 0, WIDTH, HEIGHT);

		createTrainingMenu();
	});

	btns[2].addEventListener("click", () => {
		GuiButton.destroy(...btns);
		mainCtx.clearRect(0, 0, WIDTH, HEIGHT);

		createRulesMenu(mainCtx);
	});

	btns[3].addEventListener("click", () => {
		GuiButton.destroy(...btns);
		mainCtx.clearRect(0, 0, WIDTH, HEIGHT);

		createSettingsMenu(SETTINGS);
	});
}

const createRulesMenu = (ctx) => {
	const span = document.createElement("span");
	span.style.position = "absolute";
	span.style.left = "0px";
	span.style.top = (SCREEN_HEIGHT * 0.05) + "px";
	span.style.width = SCREEN_WIDTH + "px";
	span.style.height = (SCREEN_WIDTH * 0.5) + "px";
	span.style.whiteSpace = "pre-line";
	span.style.textAlign = "center";
	document.body.appendChild(span);

	span.style.fontSize = (SCREEN_HEIGHT * 0.03) + "px";
	span.style.fontFamily = "Arial";
	span.textContent = `WILLKOMMEN BEI DINO NOTEN LESEN!

	Es gibt zwei Spielmodi: ARCADIA und TRAINING.

	Im Modus ARCADIA kannst du dich an 25 Schwierigkeitsstufen versuchen, die
	immer anspruchsvoller werden. Dabei werden die rechte Hand, die linke Hand
	und beide Hände zusammen, Vorzeichen und Tonarten trainiert.

	Im Modus TRAINING kannst du die verschiedenen Herausforderungen einzeln üben:
	- Lesen in bestimmten Hand-Lagen.
	- Lesen in bestimmten Intervallen.
	- Lesen in verschiedenen Tonarten.
	- Intervallübungen.

	Hilf Dino bei seinem Abenteuer! Um eine Note weiterzugehen, musst du nur
	einmal auf den Bildschirm tippen. Dino geht dann zur nächsten Note über.
	Wenn das Mikrofon aktiviert ist, genügt es, die richtige Note auf deinem
	Instrument zu spielen, damit Dino weitergehen kann.

	(ACHTUNG: In den Levels für beide Hände kann das Mikrofon aus technischen
	Gründen nicht verwendet werden.
	Du musst dem Schüler bzw. der Schülerin zuhören und den Bildschirm antippen,
	damit das Spiel fortgesetzt werden kann.)

	VIEL SPASS!
`

	const backBtn = new GuiButton("", SCREEN_WIDTH * 0.1, SCREEN_HEIGHT * 0.1, SCREEN_WIDTH * 0.1, SCREEN_WIDTH * 0.1, document.body, BACK_BUTTON_IMAGE_COORDS);

	backBtn.addEventListener("click", () => {
		GuiButton.destroy(backBtn);
		span.remove();

		createDinoOverviewRoom();
	});
}

const slider = document.createElement("input");
slider.type = "range";

const createSettingsMenu = async(settings) => {
	mainCtx.font = 40 * SCALE + "px Arial";

	const tw1 = mainCtx.measureText("ZEIT LIMIT").width;
	mainCtx.fillText("ZEIT LIMIT", WIDTH * 0.05 + tw1 * 0.5, HEIGHT * 0.375);
	const tw2 = mainCtx.measureText("NOTEN WERTE").width;
	mainCtx.fillText("NOTEN WERTE", WIDTH * 0.05 + tw2 * 0.5, HEIGHT * 0.675);
	mainCtx.fillText("VOLUME", WIDTH * 0.85, HEIGHT * 0.1);
	mainCtx.fillText("THRESHOLD", WIDTH * 0.85, HEIGHT * 0.1 + parseInt(mainCtx.font));
	mainCtx.fillText("ANPASSUNG", WIDTH * 0.85, HEIGHT * 0.1 + 2 * parseInt(mainCtx.font));

	const btnSets = [];

	btnSets[0] = new ButtonSet(["30 s", "45 s", "60 s", "90 s", "120 s", "KEINE"], SCREEN_WIDTH * 0.1, SCREEN_HEIGHT * 0.5, SCREEN_WIDTH * 0.1, SCREEN_WIDTH * 0.1, "Arial");
	btnSets[0].turnOffAll();
	btnSets[0].turnOn(settings.timeIndex);

	btnSets[1] = new ButtonSet(["\ue1d2", "\ue1d3", "\ue1d5", "\ue1d7", "MIX"], SCREEN_WIDTH * 0.1, SCREEN_HEIGHT * 0.8, SCREEN_WIDTH * 0.1, SCREEN_WIDTH * 0.1, "Bravura")
	btnSets[1].turnOffAll();
	btnSets[1].turnOn(settings.durationIndex);
	btnSets[1].btns[4].btn.style.font = parseInt(btnSets[1].btns[4].btn.style.font) + "px Arial";
	
	slider.style.position = "absolute";
	
	slider.style.width = SCREEN_HEIGHT * 0.7 + "px";
	slider.style.height = SCREEN_WIDTH * 0.1 + "px";
	
	slider.style.left = SCREEN_WIDTH * 0.85 + "px";
	slider.style.top = SCREEN_HEIGHT * 0.6 + "px";
	
	slider.style.transform = "translate(-50%, -50%) rotate(-90deg)";
	slider.style.transformOrigin = "center";
	
	slider.style.opacity = "0";

	slider.addEventListener("touchmove", (event) => {
		event.preventDefault();
	}, {passive: false});
	
	document.body.appendChild(slider);
	
	if (!ignoreMic) {
		onAudioProcess = await updateVolumeForThreshold;

		startMic();
	}

	const backBtn = new GuiButton("", SCREEN_WIDTH * 0.1, SCREEN_HEIGHT * 0.1, SCREEN_WIDTH * 0.1, SCREEN_WIDTH * 0.1, document.body, BACK_BUTTON_IMAGE_COORDS);

	backBtn.addEventListener("click", () => {
		slider.remove();
		onAudioProcess = updatePitch;

		stopMic().then(() => {
			mainCtx.clearRect(0, 0, WIDTH, HEIGHT);
			createDinoOverviewRoom();
		});		

		SETTINGS.timeIndex = btnSets[0].btnOnIndex;
		SETTINGS.time = parseInt(btnSets[0].names[SETTINGS.timeIndex]) * 1000;
		SETTINGS.durationIndex = btnSets[1].btnOnIndex;

		if (!SETTINGS.time) {
			SETTINGS.time = Infinity;
		}

		let duration = "w";

		switch(btnSets[1].names[SETTINGS.durationIndex]) {
			case "\ue1d3": duration = "h"; break;
			case "\ue1d5": duration = "q"; break;
			case "\ue1d7": duration = "8"; break;
			case "MIX": duration = "mixed"; break; 
		}

		SETTINGS.duration = duration;

		TOTAL_TIME = SETTINGS.time;

		for (const btnSet of btnSets) btnSet.destroy();
		GuiButton.destroy(backBtn);
	});
}

const micBtns = [];
const micBtnNames = ["MIC ON", "MIC OFF"];

const starter = () => {
	createScaleMenu();

	for (let i = 0; i < 2; i++) {
		micBtns[i] = createButton(micBtnNames[i], window.innerWidth / 2 + (i * 2 - 1) * 250, window.innerHeight / 2, 200, 200, document.body);
		micBtns[i].addEventListener("click", () => {
			destroyButtons(...micBtns);

			if (i === 0) {
				ignoreMic = false;

				startMic().then(() => {
					for (const btn of scaleBtns) document.body.appendChild(btn);
					document.body.requestFullscreen();
					setTimeout(stopMic, 1000);
				});
			} else {
				ignoreMic = true;

				for (const btn of scaleBtns) document.body.appendChild(btn);
				document.body.requestFullscreen();
			}
		});
	}	
};

starter();

// Funzioni per il Popup di Benvenuto
function chiudiPopup() {
    const popup = document.getElementById("popup-benvenuto");
    popup.style.display = "none";
    sessionStorage.setItem("popupVisto", "true");
}

function gestisciClicSfondo(evento) {
    const popup = document.getElementById("popup-benvenuto");
    if (evento.target === popup) {
        chiudiPopup();
    }
}

// Funzioni per la barra di avanzamento e lo ScrollSpy 
function aggiornaBarraProgresso() {
    const barra = document.querySelector(".barra-progresso");
    if (!barra) return;

    const altezzaTotale = document.documentElement.scrollHeight - window.innerHeight;
    const percentuale = altezzaTotale > 0 ? (window.scrollY / altezzaTotale) * 100 : 0;
    barra.style.width = percentuale + "%";
}

function aggiornaVoceAttiva() {
    const linkHome = document.querySelector('nav a[href="index.html"]');
    const linkMappa = document.querySelector('nav a[href="#mappa"]');
    const linkSitografia = document.querySelector('nav a[href="#sitografia"]');
    const sezMappa = document.getElementById("mappa");
    const sezSitografia = document.getElementById("sitografia");

    if (!linkHome || !linkMappa || !linkSitografia || !sezMappa || !sezSitografia) return;

    const posizione = window.scrollY + 180;
    const topMappa = sezMappa.getBoundingClientRect().top + window.scrollY;
    const topSitografia = sezSitografia.getBoundingClientRect().top + window.scrollY;
    const inFondoAllaPagina = (window.innerHeight + window.scrollY) >= (document.documentElement.scrollHeight - 20);

    linkHome.classList.remove("attivo");
    linkMappa.classList.remove("attivo");
    linkSitografia.classList.remove("attivo");

    if (inFondoAllaPagina || posizione >= topSitografia) {
        linkSitografia.classList.add("attivo");
    } else if (posizione >= topMappa) {
        linkMappa.classList.add("attivo");
    } else {
        linkHome.classList.add("attivo");
    }
}

// Funzioni per il pulsante "Torna su" e lo scorrimento
function controllaScorrimento() {
    const btnTornaSu = document.querySelector(".torna-su");
    if (btnTornaSu) {
        if (window.scrollY > 300) {
            btnTornaSu.style.display = "flex";
        } else {
            btnTornaSu.style.display = "none";
        }
    }

    aggiornaBarraProgresso();
    aggiornaVoceAttiva();
}

function tornaInCima(evento) {
    evento.preventDefault();
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// Onda multipla luminosa stile Siri sincronizzata con il brano
function configuraVisualizzatoreAudio() {
    const canvas = document.getElementById("onda-canvas");
    const audio = document.getElementById("audio-capolavoro");
    if (!canvas || !audio) return;

    const ctx = canvas.getContext("2d");
    const sorgente = audio.querySelector("source");
    const percorsoAudio = audio.currentSrc || (sorgente ? sorgente.getAttribute("src") : "../media/WTTJ.mp3");

    let campioniAudio = null;
    let sampleRate = 44100;
    let fase = 0;
    let ampiezzaAttuale = 1.5;
    let animazioneAttiva = false;

    // Adatta le dimensioni del canvas solo all'avvio o al ridimensionamento della finestra
    function ridimensionaCanvas() {
        canvas.width = canvas.offsetWidth;
        canvas.height = canvas.offsetHeight;
    }
    ridimensionaCanvas();
    window.addEventListener("resize", ridimensionaCanvas);

    // Prova a decodificare i campioni reali dell'MP3 (funziona con Live Server o online)
    if (percorsoAudio) {
        fetch(percorsoAudio)
            .then(function (risposta) {
                if (!risposta.ok) throw new Error("File non trovato");
                return risposta.arrayBuffer();
            })
            .then(function (buffer) {
                const AudioContextClass = window.AudioContext || window.webkitAudioContext;
                const tempCtx = new AudioContextClass();
                return tempCtx.decodeAudioData(buffer).then(function (audioBuffer) {
                    campioniAudio = audioBuffer.getChannelData(0);
                    sampleRate = audioBuffer.sampleRate;
                    tempCtx.close();
                });
            })
            .catch(function () {
                // Se aperto con doppio clic (file://) senza server, passa al movimento fluido automatico
                campioniAudio = null;
            });
    }

    function tracciaSingolaOnda(larghezza, centroY, ampiezza, frequenza, sfasamento, spessore, colore, opacita) {
        ctx.save();
        ctx.beginPath();
        ctx.lineWidth = spessore;
        ctx.lineCap = "round";
        ctx.strokeStyle = colore;
        ctx.globalAlpha = opacita;
        ctx.shadowColor = "rgba(236, 72, 153, 0.45)";
        ctx.shadowBlur = 5; 

        for (let x = 0; x <= larghezza; x += 2) {
            const smussaturaBordi = Math.pow(Math.sin((x / larghezza) * Math.PI), 3.5);
            const y = centroY + Math.sin(x * frequenza + fase + sfasamento) * ampiezza * smussaturaBordi;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }

        ctx.stroke();
        ctx.restore();
    }

    function disegnaOnda() {
        const larghezza = canvas.width;
        const altezza = canvas.height;
        const centroY = altezza / 2;

        let ampiezzaObiettivo = 1.5;

        if (!audio.paused) {
            if (campioniAudio) {
                // Calcola l'energia reale (RMS) nel punto esatto della riproduzione
                const indiceCentro = Math.floor(audio.currentTime * sampleRate);
                const finestra = 1024;
                let sommaQuadrati = 0;
                let conteggio = 0;

                for (let i = indiceCentro; i < indiceCentro + finestra && i < campioniAudio.length; i += 4) {
                    const val = campioniAudio[i];
                    sommaQuadrati += val * val;
                    conteggio++;
                }

                const rms = conteggio > 0 ? Math.sqrt(sommaQuadrati / conteggio) : 0;
                ampiezzaObiettivo = rms > 0.012
                    ? Math.min(altezza * 0.42, Math.pow(rms * 2.4, 1.25) * (altezza * 0.42))
                    : 2;
            } else {
                // Modulazione armonica realistica quando aperto senza server locale
                const battito = Math.abs(Math.sin(fase * 0.45)) * 0.55 + Math.abs(Math.cos(fase * 0.23)) * 0.45;
                ampiezzaObiettivo = (altezza * 0.12) + battito * (altezza * 0.28);
            }
        }

        // Movimento fluido senza scatti
        ampiezzaAttuale += (ampiezzaObiettivo - ampiezzaAttuale) * 0.28;

        ctx.clearRect(0, 0, larghezza, altezza);

        // 3 onde sovrapposte con sfumature rosa/fucsia coordinate al sito
        tracciaSingolaOnda(larghezza, centroY, ampiezzaAttuale * 0.65, 0.022, 1.8, 2, "#f472b6", 0.45);
        tracciaSingolaOnda(larghezza, centroY, ampiezzaAttuale * 0.85, 0.032, 0.9, 2.5, "#db2777", 0.65);
        tracciaSingolaOnda(larghezza, centroY, ampiezzaAttuale, 0.027, 0, 3.5, "#ec4899", 1);

        if (!audio.paused || ampiezzaAttuale > 1.8) {
            fase += 0.12;
            requestAnimationFrame(disegnaOnda);
        } else {
            animazioneAttiva = false;
        }
    }

    function avviaOnda() {
        if (!animazioneAttiva) {
            animazioneAttiva = true;
            disegnaOnda();
        }
    }

    audio.addEventListener("play", avviaOnda);
    audio.addEventListener("seeked", avviaOnda);

    avviaOnda();
}

// Avvio automatico al caricamento della pagina
function inizializzaPagina() {
    const barra = document.createElement("div");
    barra.className = "barra-progresso";
    document.body.prepend(barra);

    const popup = document.getElementById("popup-benvenuto");
    const btnChiudi = document.getElementById("chiudi-popup");
    const btnTornaSu = document.querySelector(".torna-su");

    if (popup && btnChiudi) {
        if (sessionStorage.getItem("popupVisto") === "true") {
            popup.style.display = "none";
        } else {
            btnChiudi.focus();
        }

        btnChiudi.addEventListener("click", chiudiPopup);
        popup.addEventListener("click", gestisciClicSfondo);

        document.addEventListener("keydown", function (evento) {
            if (evento.key === "Enter" && popup.style.display !== "none") {
                evento.preventDefault();
                chiudiPopup();
            }
        });
    }

    if (btnTornaSu) {
        btnTornaSu.style.display = "none";
        btnTornaSu.addEventListener("click", tornaInCima);
    }

    configuraVisualizzatoreAudio();

    window.addEventListener("scroll", controllaScorrimento);
    controllaScorrimento();
}

document.addEventListener("DOMContentLoaded", inizializzaPagina);

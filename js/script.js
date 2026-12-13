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

// Funzioni per il pulsante "Torna su"
function controllaScorrimento() {
    const btnTornaSu = document.querySelector(".torna-su");
    if (window.scrollY > 300) {
        btnTornaSu.style.display = "flex";
    } else {
        btnTornaSu.style.display = "none";
    }
}

function tornaInCima(evento) {
    evento.preventDefault();
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// Avvio automatico al caricamento della pagina
function inizializzaPagina() {
    const popup = document.getElementById("popup-benvenuto");
    const btnChiudi = document.getElementById("chiudi-popup");
    const btnTornaSu = document.querySelector(".torna-su");

    // Configura il popup se presente nella pagina
    if (popup && btnChiudi) {
        if (sessionStorage.getItem("popupVisto") === "true") {
            popup.style.display = "none";
        }
        btnChiudi.addEventListener("click", chiudiPopup);
        popup.addEventListener("click", gestisciClicSfondo);
    }

    // Configura il pulsante "Torna su" se presente nella pagina
    if (btnTornaSu) {
        btnTornaSu.style.display = "none";
        window.addEventListener("scroll", controllaScorrimento);
        btnTornaSu.addEventListener("click", tornaInCima);
    }
}

document.addEventListener("DOMContentLoaded", inizializzaPagina);

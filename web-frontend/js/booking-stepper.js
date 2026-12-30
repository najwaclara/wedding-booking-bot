(function () {
  function initBookingStepper() {
    const stepper = document.getElementById("bookingStepper");
    if (!stepper) return;

    const steps = Array.from(stepper.querySelectorAll(".bk-step"));
    const lines = Array.from(stepper.querySelectorAll(".bk-step-line"));
    const panels = Array.from(stepper.querySelectorAll(".bk-panel"));

    function setActiveStep(targetStep) {
      steps.forEach(function (btn) {
        const stepNum = Number(btn.dataset.step);
        let state = "upcoming";
        if (stepNum < targetStep) state = "completed";
        else if (stepNum === targetStep) state = "active";

        btn.dataset.state = state;
        btn.setAttribute("aria-selected", String(stepNum === targetStep));
      });

      lines.forEach(function (line, idx) {
        const lineStep = idx + 1;
        line.classList.toggle("is-completed", lineStep < targetStep);
      });

      panels.forEach(function (panel) {
        const panelStep = Number(panel.dataset.stepPanel);
        const isActive = panelStep === targetStep;
        panel.hidden = !isActive;
        panel.classList.toggle("is-active", isActive);
      });
    }

    steps.forEach(function (btn) {
      btn.addEventListener("click", function () {
        setActiveStep(Number(btn.dataset.step));
      });
    });

    stepper.querySelectorAll("[data-goto-step]").forEach(function (navBtn) {
      navBtn.addEventListener("click", function () {
        setActiveStep(Number(navBtn.dataset.gotoStep));
      });
    });

    // Tampilan awal menampilkan Langkah 1 selesai (centang) & Langkah 2 aktif sesuai contoh stepper
    setActiveStep(2);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initBookingStepper);
  } else {
    initBookingStepper();
  }
})();

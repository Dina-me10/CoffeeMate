// CoffeeMate brand reveal animation — draws each drink scene,
// dissolves it into particles, then assembles the CoffeeMate
// badge logo. Self-contained; only touches elements inside #cmReveal.
(function () {
  var root = document.getElementById("cmReveal");
  if (!root) return;

  root.querySelectorAll(".cm-reveal-line").forEach(function (el) {
    var len = el.getTotalLength ? el.getTotalLength() : 100;
    el.style.setProperty("--len", len);
  });

  function seedParticles(scene, cx, cy, spread) {
    var g = scene.querySelector(".cm-reveal-particles");
    if (!g) return;
    g.innerHTML = "";
    for (var i = 0; i < 16; i++) {
      var a = Math.random() * Math.PI * 2;
      var r = 40 + Math.random() * 70;
      var dx = Math.cos(a) * r;
      var dy = Math.sin(a) * r - 30;
      var x = cx + (Math.random() - 0.5) * spread;
      var y = cy + (Math.random() - 0.5) * spread * 1.4;
      var c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      c.setAttribute("cx", x);
      c.setAttribute("cy", y);
      c.setAttribute("r", 2 + Math.random() * 3);
      c.setAttribute("class", "cm-reveal-particle");
      c.style.setProperty("--dx", dx.toFixed(1) + "px");
      c.style.setProperty("--dy", dy.toFixed(1) + "px");
      c.style.animationDelay = Math.random() * 0.15 + "s";
      g.appendChild(c);
    }
  }

  var sceneA = document.getElementById("cmSceneA");
  var sceneB = document.getElementById("cmSceneB");
  var sceneC = document.getElementById("cmSceneC");
  var logoScene = document.getElementById("cmLogoScene");

  seedParticles(sceneA, 200, 260, 90);
  seedParticles(sceneB, 200, 260, 90);
  seedParticles(sceneC, 200, 250, 70);

  function playDrink(el, holdMs, drawMs) {
    return new Promise(function (resolve) {
      el.classList.add("show");
      setTimeout(function () {
        el.classList.add("dissolve");
        setTimeout(function () {
          el.classList.remove("show", "dissolve");
          resolve();
        }, 750);
      }, drawMs + holdMs);
    });
  }

  function playLogo() {
    return new Promise(function (resolve) {
      logoScene.classList.add("show");
      setTimeout(function () {
        logoScene.classList.remove("show");
        setTimeout(resolve, 900);
      }, 2600 + 2800);
    });
  }

  async function loop() {
    // stop the loop if the element gets removed from the page
    while (document.getElementById("cmReveal")) {
      await playDrink(sceneA, 700, 1400);
      await playDrink(sceneB, 700, 1500);
      await playDrink(sceneC, 700, 1300);
      await playLogo();
      await new Promise(function (r) {
        setTimeout(r, 400);
      });
    }
  }
  loop();
})();

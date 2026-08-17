console.log("CoffeeMate - Home frontend script");

// Slow the hero background video down a bit so it feels calmer
document.addEventListener("DOMContentLoaded", function () {
  var heroVideo = document.querySelector(".cm-video-bg video");
  if (heroVideo) {
    heroVideo.playbackRate = 0.4; // 1 = normal speed, lower = slower
  }
});

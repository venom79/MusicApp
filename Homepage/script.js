// document.getElementById("play-btn").addEventListener("click", function () {
//   alert("🎶 Playing your music!");
// });


const playBtn = document.getElementById("play");
let isPlaying = false;

playBtn.addEventListener("click", () => {
  if (isPlaying) {
    playBtn.textContent = "▶";
    isPlaying = false;
    alert("⏸ Music Paused");
  } else {
    playBtn.textContent = "⏸";
    isPlaying = true;
    alert("🎶 Music Playing");
  }
});

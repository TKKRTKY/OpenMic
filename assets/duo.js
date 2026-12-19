// The meeting ⇄ AI pictures, as a conversation: someone in the meeting
// speaks (one tile lights up, the route to the AI runs, the AI's wave barely
// moves while it listens), then the AI answers (its wave moves, the route back
// to the meeting runs). Who speaks, how many and for how long are random.
//
// Without this script the tiles blink on their own CSS cycles. With reduced
// motion it does nothing, and the picture stays still.
(function () {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var wait = function (ms) {
    return new Promise(function (done) { setTimeout(done, ms); });
  };
  var between = function (a, b) { return a + Math.random() * (b - a); };

  Array.prototype.forEach.call(document.querySelectorAll(".duo"), function (duo, n) {
    var tiles = Array.prototype.slice.call(duo.querySelectorAll(".tiles span"));
    if (!tiles.length) return;
    duo.classList.add("live");
    duo.dataset.phase = "idle";
    var last = -1;

    async function talk() {
      await wait(400 + n * 1700);
      for (;;) {
        duo.dataset.phase = "meeting";
        var turns = Math.random() < 0.55 ? 1 : 2;
        for (var t = 0; t < turns; t++) {
          var i;
          do { i = Math.floor(Math.random() * tiles.length); } while (i === last);
          last = i;
          tiles[i].classList.add("on");
          await wait(between(800, 2800));
          tiles[i].classList.remove("on");
          await wait(between(150, 500));
        }
        // The AI answers in one to three breaths, each of its own length,
        // with short pauses between them.
        var breaths = 1 + Math.floor(Math.random() * 3);
        for (var b = 0; b < breaths; b++) {
          duo.dataset.phase = "ai";
          await wait(between(700, 2600));
          if (b < breaths - 1) {
            duo.dataset.phase = "ai-pause";
            await wait(between(200, 550));
          }
        }
        duo.dataset.phase = "idle";
        await wait(between(500, 900));
      }
    }
    talk();
  });
})();
